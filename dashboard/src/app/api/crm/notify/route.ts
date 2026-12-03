import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, canManageCrm } from "@/lib/auth";
import { sendGmail, sendWhatsApp } from "@/lib/messaging";
import { recordAuditLog } from "@/lib/audit";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageCrm(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const channel = body?.channel === "whatsapp" ? "whatsapp" : "email";
  let recipient = String(body?.recipient ?? "").trim();
  const subject = String(body?.subject ?? "Serven CRM System").trim();
  const message = String(body?.message ?? "").trim();
  const leadId = body?.leadId ? String(body.leadId) : null;

  if (!recipient && channel === "email" && leadId) {
    const lead = await prisma.lead.findUnique({
      where: { id: leadId },
      include: { contact: true },
    });
    if (lead?.contact?.email) {
      recipient = lead.contact.email;
    }
  }

  if (!recipient || !message) {
    return NextResponse.json(
      { error: "Recipient and message are required." },
      { status: 400 }
    );
  }

  const result =
    channel === "whatsapp"
      ? await sendWhatsApp({ to: recipient, message })
      : await sendGmail({ to: recipient, subject, text: message });

  const log = await prisma.notificationLog.create({
    data: {
      channel,
      recipient,
      subject: channel === "whatsapp" ? "Direct WhatsApp Message" : subject,
      body: message,
      status: result.ok ? "sent" : "failed",
      leadId,
    },
  });

  await recordAuditLog({
    user,
    action: "create",
    entityType: "NotificationLog",
    entityId: log.id,
    summary: `Sent ${channel} (${result.mode}) to ${recipient}`,
  });

  return NextResponse.json({
    ok: result.ok,
    mode: result.mode,
    error: result.error,
    log,
  });
}
