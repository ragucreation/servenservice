import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, canManageUsers } from "@/lib/auth";
import { getMessagingStatus } from "@/lib/messaging";
import { recordAuditLog } from "@/lib/audit";

function upsertEnvKeys(updates: Record<string, string>) {
  const envPath = path.join(process.cwd(), ".env");
  let content = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";

  for (const [key, value] of Object.entries(updates)) {
    const escaped = value.replace(/"/g, '\\"');
    const line = `${key}="${escaped}"`;
    const regex = new RegExp(`^${key}=.*$`, "m");
    if (regex.test(content)) {
      content = content.replace(regex, line);
    } else {
      content = content.trimEnd() + `\n${line}\n`;
    }
    process.env[key] = value;
  }

  fs.writeFileSync(envPath, content, "utf8");
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canManageUsers(user.role)) {
    return NextResponse.json({ error: "Only Admins can manage integrations" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const provider = body?.provider === "whatsapp" ? "whatsapp" : "gmail";
  const enabled = Boolean(body?.enabled);

  if (provider === "gmail") {
    const incomingUser = String(body?.gmailUser ?? "").trim();
    const incomingPass = String(body?.gmailAppPassword ?? "").trim();

    if (incomingUser && incomingPass) {
      upsertEnvKeys({
        GMAIL_USER: incomingUser,
        GMAIL_APP_PASSWORD: incomingPass,
      });
    }

    const hasCreds = Boolean(
      process.env.GMAIL_USER?.trim() && process.env.GMAIL_APP_PASSWORD?.trim()
    );

    if (enabled && !hasCreds) {
      return NextResponse.json(
        { needsCredentials: true, error: "Gmail credentials required" },
        { status: 400 }
      );
    }

    await prisma.siteSetting.update({
      where: { id: "default" },
      data: { gmailEnabled: enabled },
    });

    await recordAuditLog({
      user,
      action: "update",
      entityType: "Integration",
      entityId: "gmail",
      summary: `${enabled ? "Enabled" : "Disabled"} Gmail SMTP integration`,
    });
  } else {
    const incomingPhoneId = String(body?.whatsappPhoneNumberId ?? "").trim();
    const incomingToken = String(body?.whatsappAccessToken ?? "").trim();

    if (incomingPhoneId && incomingToken) {
      upsertEnvKeys({
        WHATSAPP_PHONE_NUMBER_ID: incomingPhoneId,
        WHATSAPP_ACCESS_TOKEN: incomingToken,
      });
    }

    const hasCreds = Boolean(
      process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() &&
        process.env.WHATSAPP_ACCESS_TOKEN?.trim()
    );

    if (enabled && !hasCreds) {
      return NextResponse.json(
        { needsCredentials: true, error: "WhatsApp Cloud API credentials required" },
        { status: 400 }
      );
    }

    await prisma.siteSetting.update({
      where: { id: "default" },
      data: { whatsappEnabled: enabled },
    });

    await recordAuditLog({
      user,
      action: "update",
      entityType: "Integration",
      entityId: "whatsapp",
      summary: `${enabled ? "Enabled" : "Disabled"} WhatsApp Cloud API integration`,
    });
  }

  const status = await getMessagingStatus();
  return NextResponse.json({ status });
}
