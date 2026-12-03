"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, AlertTriangle, X, Loader2 } from "lucide-react";

export function DbResetButton({ canReset }: { canReset: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!canReset) return null;

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/db-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: confirmText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Reset failed");
      } else {
        setOpen(false);
        setConfirmText("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setConfirmText("");
          setError(null);
        }}
        className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-[#FF3B30]/25 bg-[#FF3B30]/[0.06] hover:bg-[#FF3B30]/10 text-[#FF3B30] text-xs font-semibold transition-colors"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Reset &amp; Re-Seed Database
      </button>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 bg-black/25 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-enter w-full max-w-md bg-white rounded-2xl border border-black/[0.08] shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#FF3B30]/10 text-[#FF3B30] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#1D1D1F]">
                    Reset Database to Initial Seed?
                  </h3>
                  <p className="text-[11px] text-[#6E6E73]">
                    Clears all leads, edits, and logs, then restores the default demo dataset.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-full bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleReset} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#6E6E73] mb-1">
                  Type <span className="font-mono font-bold text-[#1D1D1F]">RESET</span> to confirm
                </label>
                <input
                  required
                  suppressHydrationWarning
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="RESET"
                  className="w-full rounded-xl border border-black/[0.08] bg-[#FBFBFD] px-3.5 py-2 text-xs font-mono"
                />
              </div>

              {error && (
                <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#F5F5F7] text-xs font-medium text-[#1D1D1F]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy || confirmText.trim() !== "RESET"}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF3B30] hover:bg-[#E0352B] text-white text-xs font-semibold disabled:opacity-50"
                >
                  {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {busy ? "Resetting..." : "Confirm Reset"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
