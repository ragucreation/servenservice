import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, canEditCms } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { recordAuditLog } from "@/lib/audit";

const ALLOWED_KINDS = new Set(["image", "video", "pdf", "doc", "ppt"]);

const MIME_BY_KIND: Record<string, string> = {
  image: "image/png",
  video: "video/mp4",
  pdf: "application/pdf",
  doc: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ppt: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

function inferKindFromFilename(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  if (ext === ".pdf") return "pdf";
  if ([".doc", ".docx", ".txt", ".rtf"].includes(ext)) return "doc";
  if ([".ppt", ".pptx", ".key"].includes(ext)) return "ppt";
  if ([".mp4", ".webm", ".mov", ".m4v"].includes(ext)) return "video";
  return "image";
}

export async function GET() {
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const assets = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ assets });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canEditCms(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const contentType = req.headers.get("content-type") || "";
  let title = "";
  let kind = "image";
  let url = "";
  let mimeType = "image/png";
  let sizeBytes = 0;
  let altText: string | null = null;

  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    title = String(form.get("title") ?? "").trim();
    const requestedKind = String(form.get("kind") ?? "").trim();

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    fs.mkdirSync(uploadsDir, { recursive: true });

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const uniqueName = `${Date.now()}-${safeName}`;
    const bytes = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(path.join(uploadsDir, uniqueName), bytes);

    kind = ALLOWED_KINDS.has(requestedKind)
      ? requestedKind
      : inferKindFromFilename(file.name);
    title = title || file.name;
    url = `/uploads/${uniqueName}`;
    mimeType = file.type || MIME_BY_KIND[kind] || "application/octet-stream";
    sizeBytes = bytes.length;
  } else {
    const body = await req.json().catch(() => null);
    title = String(body?.title ?? "").trim();
    url = String(body?.url ?? "").trim();
    const rawKind = String(body?.kind ?? "image").toLowerCase();
    kind = ALLOWED_KINDS.has(rawKind) ? rawKind : "image";
    mimeType = String(body?.mimeType ?? MIME_BY_KIND[kind] ?? "application/octet-stream");
    sizeBytes = Number(body?.sizeBytes ?? 0);
    altText = body?.altText ? String(body.altText) : null;
  }

  if (!title || !url) {
    return NextResponse.json({ error: "Title and URL or file are required" }, { status: 400 });
  }

  const asset = await prisma.mediaAsset.create({
    data: {
      title,
      kind,
      url,
      mimeType,
      sizeBytes,
      altText,
      uploadedById: user.id,
    },
  });

  await recordAuditLog({
    user,
    action: "create",
    entityType: "MediaAsset",
    entityId: asset.id,
    summary: `Added ${asset.kind.toUpperCase()} asset: ${asset.title}`,
  });

  return NextResponse.json({ asset }, { status: 201 });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canEditCms(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  await prisma.mediaAsset.delete({ where: { id } });
  await recordAuditLog({
    user,
    action: "delete",
    entityType: "MediaAsset",
    entityId: id,
    summary: `Deleted media asset ${id}`,
  });

  return NextResponse.json({ ok: true });
}
