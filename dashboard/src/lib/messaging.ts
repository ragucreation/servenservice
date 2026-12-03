import nodemailer from "nodemailer";
import { prisma } from "./prisma";

export async function getMessagingStatus() {
  const settings = await prisma.siteSetting.findUnique({ where: { id: "default" } });
  const gmailConfigured = Boolean(
    process.env.GMAIL_USER?.trim() && process.env.GMAIL_APP_PASSWORD?.trim()
  );
  const whatsappConfigured = Boolean(
    process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() &&
      process.env.WHATSAPP_ACCESS_TOKEN?.trim()
  );

  return {
    gmailConfigured,
    whatsappConfigured,
    gmailEnabled: gmailConfigured && (settings?.gmailEnabled ?? true),
    whatsappEnabled: whatsappConfigured && (settings?.whatsappEnabled ?? true),
    gmailUser: process.env.GMAIL_USER?.trim() || "",
  };
}

export async function sendGmail(params: {
  to: string;
  subject: string;
  text: string;
}): Promise<{ ok: boolean; mode: "live" | "simulated"; error?: string }> {
  const settings = await prisma.siteSetting.findUnique({ where: { id: "default" } });
  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");

  if (!user || !pass || settings?.gmailEnabled === false) {
    return { ok: true, mode: "simulated" };
  }

  const recipient = params.to.trim();
  if (!recipient || !recipient.includes("@")) {
    return {
      ok: false,
      mode: "live",
      error: "Please enter a valid recipient email address.",
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `Serven CRM System <${user}>`,
      to: recipient,
      subject: params.subject,
      text: params.text,
    });

    return { ok: true, mode: "live" };
  } catch (err) {
    return {
      ok: false,
      mode: "live",
      error: err instanceof Error ? err.message : "Gmail SMTP error",
    };
  }
}

export async function sendWhatsApp(params: {
  to: string;
  message: string;
}): Promise<{ ok: boolean; mode: "live" | "simulated"; error?: string }> {
  const settings = await prisma.siteSetting.findUnique({ where: { id: "default" } });
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const token = process.env.WHATSAPP_ACCESS_TOKEN?.trim();

  if (!phoneNumberId || !token || settings?.whatsappEnabled === false) {
    return { ok: true, mode: "simulated" };
  }

  const normalizedTo = params.to.replace(/[^\d]/g, "");
  if (!normalizedTo) {
    return { ok: false, mode: "live", error: "Invalid WhatsApp phone number" };
  }

  try {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: normalizedTo,
          type: "text",
          text: { body: params.message },
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      return { ok: false, mode: "live", error: errText };
    }

    return { ok: true, mode: "live" };
  } catch (err) {
    return {
      ok: false,
      mode: "live",
      error: err instanceof Error ? err.message : "WhatsApp Cloud API error",
    };
  }
}
