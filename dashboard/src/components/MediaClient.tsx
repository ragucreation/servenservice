"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Trash2,
  Film,
  Image as ImageIcon,
  FileText,
  Presentation,
  FileType2,
  Upload,
  ExternalLink,
  Search,
  X,
} from "lucide-react";

interface Asset {
  id: string;
  title: string;
  kind: string;
  url: string;
  mimeType: string;
  sizeBytes?: number;
  altText: string | null;
}

const FILTERS = [
  { key: "all", label: "All" },
  { key: "image", label: "Images" },
  { key: "video", label: "Videos" },
  { key: "pdf", label: "PDF" },
  { key: "doc", label: "Docs" },
  { key: "ppt", label: "PPT" },
];

export function MediaClient({
  initialAssets,
  canEdit,
}: {
  initialAssets: Asset[];
  canEdit: boolean;
}) {
  const [assets, setAssets] = useState(initialAssets);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState("image");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      if (filter !== "all" && a.kind !== filter) return false;
      if (!q) return true;
      return a.title.toLowerCase().includes(q) || a.url.toLowerCase().includes(q);
    });
  }, [assets, filter, search]);

  async function addAsset(e: React.FormEvent) {
    e.preventDefault();
    setUploading(true);
    try {
      let res: Response;
      if (file) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("title", title || file.name);
        fd.append("kind", kind);
        res = await fetch("/api/admin/media", { method: "POST", body: fd });
      } else {
        res = await fetch("/api/admin/media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, kind, url }),
        });
      }
      if (res.ok) {
        const { asset } = await res.json();
        setAssets((prev) => [asset, ...prev]);
        setTitle("");
        setUrl("");
        setFile(null);
        setIsModalOpen(false);
      }
    } finally {
      setUploading(false);
    }
  }

  async function removeAsset(id: string) {
    const res = await fetch(`/api/admin/media?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) setAssets((prev) => prev.filter((a) => a.id !== id));
  }

  function renderPreview(asset: Asset) {
    if (asset.kind === "video") {
      return <video src={asset.url} controls className="w-full h-full object-cover" />;
    }
    if (asset.kind === "pdf") {
      return (
        <div className="flex flex-col items-center justify-center gap-2 text-center p-4 bg-[#FFF5F5] w-full h-full">
          <div className="w-11 h-11 rounded-2xl bg-[#FF3B30]/10 text-[#FF3B30] flex items-center justify-center">
            <FileType2 className="w-5 h-5" />
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#FF3B30]/10 text-[#D70015] text-[10px] font-semibold uppercase">
            PDF
          </span>
        </div>
      );
    }
    if (asset.kind === "doc") {
      return (
        <div className="flex flex-col items-center justify-center gap-2 text-center p-4 bg-[#F0F7FF] w-full h-full">
          <div className="w-11 h-11 rounded-2xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#007AFF]/10 text-[#007AFF] text-[10px] font-semibold uppercase">
            Document
          </span>
        </div>
      );
    }
    if (asset.kind === "ppt") {
      return (
        <div className="flex flex-col items-center justify-center gap-2 text-center p-4 bg-[#FFF7ED] w-full h-full">
          <div className="w-11 h-11 rounded-2xl bg-[#FF9500]/15 text-[#EA580C] flex items-center justify-center">
            <Presentation className="w-5 h-5" />
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#FF9500]/15 text-[#C2410C] text-[10px] font-semibold uppercase">
            Deck
          </span>
        </div>
      );
    }
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={asset.url}
        alt={asset.altText || asset.title}
        className="w-full h-full object-contain p-3"
      />
    );
  }

  function renderKindIcon(k: string) {
    if (k === "video") return <Film className="w-3.5 h-3.5 text-[#007AFF] shrink-0" />;
    if (k === "pdf") return <FileType2 className="w-3.5 h-3.5 text-[#FF3B30] shrink-0" />;
    if (k === "doc") return <FileText className="w-3.5 h-3.5 text-[#007AFF] shrink-0" />;
    if (k === "ppt") return <Presentation className="w-3.5 h-3.5 text-[#FF9500] shrink-0" />;
    return <ImageIcon className="w-3.5 h-3.5 text-[#34C759] shrink-0" />;
  }

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Apple Segmented Filter + Search + Upload */}
      <div className="flex flex-wrap items-center justify-between gap-3 animate-enter">
        <div className="inline-flex flex-wrap items-center gap-1 bg-[#ECEFEB] p-1 rounded-full">
          {FILTERS.map((f) => {
            const count =
              f.key === "all"
                ? assets.length
                : assets.filter((a) => a.kind === f.key).length;
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs transition-all ${
                  active
                    ? "bg-white text-[#1D1D1F] font-semibold shadow-xs"
                    : "text-[#5E6E66] hover:text-[#1D1D1F] font-medium"
                }`}
              >
                <span>{f.label}</span>
                <span className="text-[11px] text-[#7A8B82] font-normal">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#7A8B82] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              suppressHydrationWarning
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter media..."
              className="w-52 rounded-full border border-[#E2E8E4] bg-white pl-9 pr-4 py-1.5 text-xs text-[#1D1D1F] placeholder:text-[#8A9891] shadow-2xs focus:outline-none focus:border-[#0E7C5B]"
            />
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0E7C5B] hover:bg-[#0B664B] text-white text-xs font-semibold transition-colors shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Media
            </button>
          )}
        </div>
      </div>

      {/* Apple Photos-style Compact Grid */}
      {visible.length === 0 ? (
        <div className="bg-white border border-black/[0.06] rounded-2xl p-12 text-center text-xs text-[#6E6E73] animate-enter">
          No media assets match your filter.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {visible.map((asset, idx) => (
            <div
              key={asset.id}
              style={{ animationDelay: `${idx * 25}ms` }}
              className="animate-enter group bg-white border border-black/[0.06] rounded-2xl overflow-hidden flex flex-col shadow-2xs hover:-translate-y-0.5 hover:shadow-md transition-[transform,box-shadow] duration-200"
            >
              <div className="h-36 bg-[#F5F5F7] flex items-center justify-center overflow-hidden">
                {renderPreview(asset)}
              </div>
              <div className="p-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#1D1D1F] truncate flex items-center gap-1.5">
                    {renderKindIcon(asset.kind)}
                    <span className="truncate">{asset.title}</span>
                  </div>
                  <div className="text-[11px] text-[#86868B] truncate mt-0.5">
                    {asset.url}
                  </div>
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                  <a
                    href={asset.url}
                    target="_blank"
                    rel="noreferrer"
                    title="Open / Download"
                    className="p-1.5 text-[#007AFF] hover:bg-[#007AFF]/10 rounded-full transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => removeAsset(asset.id)}
                      title="Delete"
                      className="p-1.5 text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-full transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload / Add Media Modal */}
      {canEdit && isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-media-title"
        >
          <div className="w-full max-w-md bg-white border border-black/[0.08] rounded-2xl shadow-xl overflow-hidden animate-enter">
            <div className="flex items-center justify-between px-5 py-4 border-b border-black/[0.06]">
              <h2 id="new-media-title" className="text-sm font-semibold text-[#1D1D1F]">
                Add Media Asset
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close"
                className="p-1 rounded-lg text-[#6E6E73] hover:bg-[#F5F5F7]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={addAsset} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#424245] mb-1">
                  Asset Title
                </label>
                <input
                  required={!file}
                  suppressHydrationWarning
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. BRSR Readiness Deck"
                  className="w-full rounded-xl border border-black/[0.1] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#424245] mb-1">
                    Kind
                  </label>
                  <select
                    value={kind}
                    onChange={(e) => setKind(e.target.value)}
                    className="w-full rounded-xl border border-black/[0.1] px-3 py-2 text-sm bg-white"
                  >
                    <option value="image">Image</option>
                    <option value="video">Video</option>
                    <option value="pdf">PDF (.pdf)</option>
                    <option value="doc">Doc (.doc/.docx)</option>
                    <option value="ppt">PPT (.ppt/.pptx)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#424245] mb-1">
                    Upload File
                  </label>
                  <label className="flex items-center justify-center gap-1.5 w-full rounded-xl border border-dashed border-black/15 bg-[#FBFBFD] hover:bg-[#F5F5F7] px-3 py-2 text-xs text-[#1D1D1F] cursor-pointer truncate">
                    <Upload className="w-3.5 h-3.5 text-[#007AFF] shrink-0" />
                    <span className="truncate">{file ? file.name : "Choose file"}</span>
                    <input
                      type="file"
                      accept=".png,.jpg,.jpeg,.webp,.svg,.mp4,.webm,.pdf,.doc,.docx,.ppt,.pptx"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0] ?? null;
                        setFile(f);
                        if (f && !title) setTitle(f.name);
                        if (f) {
                          const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
                          if (ext === "pdf") setKind("pdf");
                          else if (["doc", "docx"].includes(ext)) setKind("doc");
                          else if (["ppt", "pptx"].includes(ext)) setKind("ppt");
                          else if (["mp4", "webm"].includes(ext)) setKind("video");
                          else setKind("image");
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#424245] mb-1">
                  Asset URL (if not uploading a file)
                </label>
                <input
                  required={!file}
                  suppressHydrationWarning
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="/images/... or https://..."
                  className="w-full rounded-xl border border-black/[0.1] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-black/[0.1] text-xs font-medium text-[#424245] hover:bg-[#F5F5F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0E7C5B] text-white text-xs font-semibold disabled:opacity-60"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {uploading ? "Uploading..." : "Add Media"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
