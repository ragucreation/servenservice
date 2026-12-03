import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const CRM_URL = process.env.CRM_DASHBOARD_URL || 'http://127.0.0.1:3000';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type');
  const query = type ? `?type=${encodeURIComponent(type)}` : '';

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(`${CRM_URL}/api/cms/public${query}`, {
      cache: 'no-store',
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!res.ok) {
      return NextResponse.json({ items: [] }, { status: 200 });
    }
    const data = await res.json();
    return NextResponse.json(data, { status: 200 });
  } catch {
    return NextResponse.json({ items: [] }, { status: 200 });
  }
}
