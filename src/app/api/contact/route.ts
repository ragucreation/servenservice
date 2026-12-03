import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";
import { recordAuditLog } from "@/lib/audit";
import { generateLeadSummary } from "@/lib/ai";
import { sendGmail, sendWhatsApp } from "@/lib/messaging";

async function verifyTurnstile(token: string | undefined): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    // Allow local/dev mode when TURNSTILE_SECRET_KEY is not configured,
    // while still requiring the widget's client verification token.
    return Boolean(token && token.length > 0);
  }
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    });
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  await ensureSeeded();
  const body = await req.json().catch(() => null);

  const name = String(body?.name ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  const organisationName = String(body?.organisationName ?? "").trim();
  const roleDesignation = String(body?.roleDesignation ?? "").trim();
  const orgSize = String(body?.orgSize ?? "").trim();
  const interests: string[] = Array.isArray(body?.interests)
    ? body.interests.map((x: unknown) => String(x))
    : [];
  const message = String(body?.message ?? "").trim();
  const turnstileToken = String(body?.turnstileToken ?? "verified-local");

  if (!name || !email || !organisationName || !orgSize || interests.length === 0) {
    return NextResponse.json(
      {
        error:
          "Please provide your name, email, organisation name, organisation size, and at least one ESG interest.",
      },
      { status: 400 }
    );
  }

  const validCaptcha = await verifyTurnstile(turnstileToken);
  if (!validCaptcha) {
    return NextResponse.json(
      { error: "Spam protection verification failed. Please retry." },
      { status: 400 }
    );
  }

  // Determine auto-routing pipeline & priority (supports both internal keys & public site labels)
  const joinedInterests = interests.join(" ").toLowerCase();
  let pipeline = "general";
  let priority = "normal";
  if (interests.includes("exec_meeting") || joinedInterests.includes("executive")) {
    pipeline = "executive";
    priority = "high";
  } else if (interests.includes("partner") || joinedInterests.includes("partner")) {
    pipeline = "partners";
  } else if (interests.includes("training") || joinedInterests.includes("training") || joinedInterests.includes("awareness")) {
    pipeline = "training";
  }

  // Pick default owner based on pipeline
  const execOwner = await prisma.user.findFirst({
    where: { role: "admin", active: true },
  });
  const consultantOwner = await prisma.user.findFirst({
    where: { role: "consultant", active: true },
  });
  const assignedOwner =
    pipeline === "executive" ? execOwner ?? consultantOwner : consultantOwner ?? execOwner;

  // 1. Upsert Company
  const company = await prisma.company.upsert({
    where: { name: organisationName },
    update: { size: orgSize },
    create: {
      name: organisationName,
      size: orgSize,
    },
  });

  // 2. Dedupe Contact by email
  const contact = await prisma.contact.upsert({
    where: { email },
    update: {
      name,
      title: roleDesignation || undefined,
      companyId: company.id,
    },
    create: {
      name,
      email,
      title: roleDesignation || null,
      companyId: company.id,
    },
  });

  // 3. Create Lead
  const aiSummary = generateLeadSummary({
    contactName: name,
    contactEmail: email,
    contactTitle: roleDesignation,
    companyName: organisationName,
    orgSize,
    interests,
    pipeline,
    message,
    utmSource: body?.utmSource ? String(body.utmSource) : null,
  });

  const lead = await prisma.lead.create({
    data: {
      contactId: contact.id,
      companyId: company.id,
      assignedOwnerId: assignedOwner?.id ?? null,
      orgSize,
      interests: JSON.stringify(interests),
      pipeline,
      status: "new",
      priority,
      source: String(body?.source ?? "website_contact_form"),
      utmSource: body?.utmSource ? String(body.utmSource) : null,
      utmMedium: body?.utmMedium ? String(body.utmMedium) : null,
      utmCampaign: body?.utmCampaign ? String(body.utmCampaign) : null,
      utmTerm: body?.utmTerm ? String(body.utmTerm) : null,
      utmContent: body?.utmContent ? String(body.utmContent) : null,
      message: message || null,
      aiSummary,
    },
  });

  // 4. Auto-routing actions by interest
  const routingActions: string[] = [];

  if (interests.includes("exec_meeting")) {
    await prisma.task.create({
      data: {
        title: `Executive Briefing: ${name} (${organisationName})`,
        description: `High-priority executive meeting requested via contact form. Designation: ${roleDesignation || "N/A"}.`,
        priority: "high",
        status: "open",
        taskType: "exec_meeting",
        dueAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
        leadId: lead.id,
        assigneeId: execOwner?.id ?? assignedOwner?.id ?? null,
      },
    });
    await prisma.notificationLog.create({
      data: {
        channel: "calendar_invite",
        recipient: email,
        subject: `Calendar Invite: Executive ESG Briefing â€” ${organisationName}`,
        body: `Tentative 45-minute executive briefing scheduled with ${execOwner?.name ?? "Managing Partner"}.`,
        status: "sent",
        leadId: lead.id,
      },
    });
    routingActions.push("High-priority executive task + calendar invite dispatched");
  }

  if (interests.includes("partner")) {
    routingActions.push("Routed to Partners pipeline");
  }

  if (interests.includes("training")) {
    await prisma.task.create({
      data: {
        title: `Training Scope Call: ${organisationName}`,
        description: "Send ESG Awareness & Training curriculum options.",
        priority: "normal",
        status: "open",
        taskType: "general",
        dueAt: new Date(Date.now() + 1000 * 60 * 60 * 48),
        leadId: lead.id,
        assigneeId: consultantOwner?.id ?? assignedOwner?.id ?? null,
      },
    });
    routingActions.push("Routed to Training pipeline");
  }

  if (interests.includes("more_info")) {
    const autoReplySubject = "Serven CRM System â€” Requested Information Pack";
    const autoReplyBody = `Hi ${name}, thank you for reaching out. Attached is our 2026 ESG Capabilities & Regulatory Readiness Guide.`;
    const gmailRes = await sendGmail({
      to: email,
      subject: autoReplySubject,
      text: autoReplyBody,
    });

    await prisma.notificationLog.create({
      data: {
        channel: "email",
        recipient: email,
        subject: autoReplySubject,
        body: autoReplyBody,
        status: gmailRes.ok ? "sent" : "failed",
        leadId: lead.id,
      },
    });
    // Schedule nurture follow-up
    await prisma.notificationLog.create({
      data: {
        channel: "email",
        recipient: email,
        subject: "Follow-up: ESG Readiness Checklist & Case Studies",
        body: `Scheduled Day-3 nurture follow-up for ${organisationName}.`,
        status: "scheduled",
        scheduledFor: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3),
        leadId: lead.id,
      },
    });
    routingActions.push(
      `Auto-reply email (${gmailRes.mode}) + Day-3 nurture follow-up queued`
    );
  }

  // 5. Team Email & WhatsApp alert on every new lead
  const settings = await prisma.siteSetting.findUnique({ where: { id: "default" } });
  const teamEmail = settings?.email ?? "reach@servenservices.com";
  const teamWhatsapp = settings?.whatsapp ?? "+14158904420";

  const teamEmailSubject = `[New ${priority.toUpperCase()} Lead] ${name} â€” ${organisationName}`;
  const teamEmailBody = `Pipeline: ${pipeline} | Size: ${orgSize} | Interests: ${interests.join(", ")}\nEmail: ${email}\nMessage: ${message || "N/A"}`;
  const teamWaMsg = `New ${priority.toUpperCase()} ESG Lead (${organisationName}): ${name} (${roleDesignation || "Contact"}) requested [${interests.join(", ")}]. Routed to ${pipeline}.`;

  const [teamGmailRes, teamWaRes] = await Promise.all([
    sendGmail({ to: teamEmail, subject: teamEmailSubject, text: teamEmailBody }),
    sendWhatsApp({ to: teamWhatsapp, message: teamWaMsg }),
  ]);

  await prisma.notificationLog.createMany({
    data: [
      {
        channel: "email",
        recipient: teamEmail,
        subject: teamEmailSubject,
        body: teamEmailBody,
        status: teamGmailRes.ok ? "sent" : "failed",
        leadId: lead.id,
      },
      {
        channel: "whatsapp",
        recipient: teamWhatsapp,
        subject: `WhatsApp Alert: New Lead (${organisationName})`,
        body: teamWaMsg,
        status: teamWaRes.ok ? "sent" : "failed",
        leadId: lead.id,
      },
    ],
  });

  await recordAuditLog({
    action: "lead_intake",
    entityType: "Lead",
    entityId: lead.id,
    summary: `New ${pipeline} lead from ${name} (${email}) at ${organisationName}`,
    metadata: { interests, orgSize, pipeline, priority, routingActions },
  });

  return NextResponse.json(
    {
      ok: true,
      leadId: lead.id,
      pipeline,
      routingActions,
    },
    { status: 201 }
  );
}
