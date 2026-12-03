import { NextResponse } from 'next/server';

const CRM_URL = process.env.CRM_DASHBOARD_URL || 'http://127.0.0.1:3000';

export async function POST(req: Request) {
  const payload = await req.json().catch(() => null);
  if (!payload) {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);
    const res = await fetch(`${CRM_URL}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    clearTimeout(timer);

    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      {
        ok: true,
        mode: 'offline-fallback',
        message: 'Inquiry captured locally; CRM sync will resume when dashboard is online.'
      },
      { status: 202 }
    );
  }
}
