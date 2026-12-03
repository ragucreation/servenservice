import fs from "node:fs";
import path from "node:path";
import { requireAdminPage } from "@/lib/require-admin";
import { canManageUsers } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMessagingStatus } from "@/lib/messaging";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { SettingsClient } from "@/components/SettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const user = await requireAdminPage();
  const [
    settings,
    messaging,
    emailCount,
    waCount,
    calCount,
    leadCount,
    contactCount,
    companyCount,
    cmsCount,
    versionCount,
    auditCount,
  ] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
    getMessagingStatus(),
    prisma.notificationLog.count({ where: { channel: "email", status: "sent" } }),
    prisma.notificationLog.count({ where: { channel: "whatsapp", status: "sent" } }),
    prisma.notificationLog.count({ where: { channel: "calendar_invite" } }),
    prisma.lead.count(),
    prisma.contact.count(),
    prisma.company.count(),
    prisma.service.count(),
    prisma.contentVersion.count(),
    prisma.auditLog.count(),
  ]);

  let dbSizeKb = 0;
  try {
    const dbPath = path.join(process.cwd(), "prisma", "dev.db");
    dbSizeKb = Math.round(fs.statSync(dbPath).size / 1024);
  } catch {
    dbSizeKb = 0;
  }

  return (
    <>
      <AdminPageHeader
        title="Site Settings"
        subtitle="Permanent Serven Services profile, Gmail & WhatsApp integrations, and database health"
      />
      <SettingsClient
        initialSettings={JSON.parse(JSON.stringify(settings))}
        messaging={messaging}
        stats={{
          dbSizeKb,
          leadCount,
          contactCount,
          companyCount,
          cmsCount,
          versionCount,
          auditCount,
          emailCount,
          waCount,
          calCount,
        }}
        canEdit={canManageUsers(user.role)}
      />
    </>
  );
}
