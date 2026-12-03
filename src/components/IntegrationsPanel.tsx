"use client";

import { useState } from "react";
import { Loader2, KeyRound, X } from "lucide-react";

interface MessagingStatus {
  gmailConfigured: boolean;
  whatsappConfigured: boolean;
  gmailEnabled: boolean;
  whatsappEnabled: boolean;
  gmailUser: string;
}

function GmailLogo() {
  return (
    <svg viewBox="0 0 48 48" className="w-7 h-7 shrink-0" aria-hidden="true">
      <path fill="#4caf50" d="M45 16.2l-5 2.75-5 4.75L35 40h7c1.657 0 3-1.343 3-3V16.2z" />
      <path fill="#1e88e5" d="M3 16.2l3.614 1.71L13 23.7V40H6c-1.657 0-3-1.343-3-3V16.2z" />
      <polygon fill="#e53935" points="35,11.2 24,19.45 13,11.2 12,17 13,23.7 24,31.95 35,23.7 36,17" />
      <path
        fill="#c62828"
        d="M3 12.298V16.2l10 7.5V11.2L9.876 8.859C9.132 8.301 8.228 8 7.298 8 4.924 8 3 9.924 3 12.298z"
      />
      <path
        fill="#fbc02d"
        d="M45 12.298V16.2l-10 7.5V11.2l3.124-2.341C38.868 8.301 39.772 8 40.702 8 43.076 8 45 9.924 45 12.298z"
      />
    </svg>
  );
}

function WhatsAppLogo() {
  return (
    <svg viewBox="0 0 48 48" className="w-7 h-7 shrink-0" aria-hidden="true">
      <path
        fill="#25D366"
        d="M24 4C12.954 4 4 12.954 4 24c0 3.748 1.033 7.253 2.825 10.25L4 44l9.99-2.754A19.89 19.89 0 0024 44c11.046 0 20-8.954 20-20S35.046 4 24 4z"
      />
      <path
        fill="#FFFFFF"
        d="M34.5 29.3c-.6-.3-3.5-1.7-4-1.9-.5-.2-.9-.3-1.3.3-.4.6-1.5 1.9-1.8 2.3-.3.4-.7.4-1.3.1-.6-.3-2.5-.9-4.7-2.9-1.7-1.5-2.9-3.4-3.2-4-.3-.6 0-.9.3-1.2.3-.3.6-.7.9-1 .3-.3.4-.6.6-1 .2-.4.1-.7 0-1-.1-.3-1.3-3.1-1.8-4.3-.5-1.1-1-1-1.3-1h-1.1c-.4 0-1 .1-1.5.7-.5.6-2 1.9-2 4.7s2 5.5 2.3 5.9c.3.4 4 6.1 9.7 8.5 1.4.6 2.4.9 3.2 1.2 1.4.4 2.6.4 3.6.2 1.1-.2 3.5-1.4 4-2.8.5-1.4.5-2.6.3-2.8-.2-.2-.5-.4-1.1-.7z"
      />
    </svg>
  );
}

function AppleToggle({
  checked,
  disabled,
  onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-200 disabled:opacity-50 ${
        checked ? "bg-[#34C759]" : "bg-[#E5E5EA]"
      }`}
    >
      <span
        style={{
          transform: checked ? "translateX(20px)" : "translateX(0px)",
          transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
        }}
        className="pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200"
      />
    </button>
  );
}

export function IntegrationsPanel({
  initialStatus,
  canEdit,
  embedded = false,
}: {
  initialStatus: MessagingStatus;
  canEdit: boolean;
  embedded?: boolean;
}) {
  const [status, setStatus] = useState<MessagingStatus>(initialStatus);
  const [busy, setBusy] = useState<"gmail" | "whatsapp" | null>(null);
  const [activeModal, setActiveModal] = useState<"gmail" | "whatsapp" | null>(null);

  const [gmailUser, setGmailUser] = useState(initialStatus.gmailUser || "");
  const [gmailPass, setGmailPass] = useState("");
  const [waPhoneId, setWaPhoneId] = useState("");
  const [waToken, setWaToken] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function toggleProvider(provider: "gmail" | "whatsapp") {
    if (!canEdit) return;
    setError(null);
    const currentlyEnabled =
      provider === "gmail" ? status.gmailEnabled : status.whatsappEnabled;
    const isConfigured =
      provider === "gmail" ? status.gmailConfigured : status.whatsappConfigured;

    if (!currentlyEnabled && !isConfigured) {
      setActiveModal(provider);
      return;
    }

    setBusy(provider);
    try {
      const res = await fetch("/api/admin/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, enabled: !currentlyEnabled }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus(data.status);
      } else if (data.needsCredentials) {
        setActiveModal(provider);
      } else {
        setError(data.error || "Failed to update toggle");
      }
    } finally {
      setBusy(null);
    }
  }

  async function saveCredentials(provider: "gmail" | "whatsapp", e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(provider);
    try {
      const payload =
        provider === "gmail"
          ? { provider, enabled: true, gmailUser, gmailAppPassword: gmailPass }
          : {
              provider,
              enabled: true,
              whatsappPhoneNumberId: waPhoneId,
              whatsappAccessToken: waToken,
            };

      const res = await fetch("/api/admin/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus(data.status);
        setActiveModal(null);
        if (provider === "gmail") {
          setGmailPass("");
        } else {
          setWaToken("");
        }
      } else {
        setError(data.error || "Unable to save credentials");
      }
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
          {error}
        </div>
      )}

      <div className={embedded ? "divide-y divide-black/[0.06]" : "space-y-4"}>
        {/* Gmail Card / Row */}
        <div
          className={
            embedded
              ? "py-3.5"
              : "bg-white border border-black/[0.08] rounded-2xl p-5 space-y-4"
          }
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F5F5F7] flex items-center justify-center shrink-0">
                <GmailLogo />
              </div>
              <div>
                <div className="text-sm font-semibold text-[#1D1D1F]">Gmail</div>
                <div className="text-[11px] text-[#6E6E73]">
                  {status.gmailEnabled
                    ? `Active (${status.gmailUser})`
                    : status.gmailConfigured
                    ? "Paused (credentials saved)"
                    : "Not connected"}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {embedded && canEdit && (
                <button
                  type="button"
                  onClick={() => setActiveModal("gmail")}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#007AFF] hover:underline"
                >
                  <KeyRound className="w-3 h-3" />
                  Configure
                </button>
              )}
              {busy === "gmail" && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#86868B]" />}
              <AppleToggle
                checked={status.gmailEnabled}
                disabled={!canEdit || busy === "gmail"}
                onChange={() => toggleProvider("gmail")}
              />
            </div>
          </div>

          {!embedded && canEdit && (
            <button
              type="button"
              onClick={() => setActiveModal("gmail")}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#007AFF] hover:underline"
            >
              <KeyRound className="w-3 h-3" />
              Configure Gmail credentials
            </button>
          )}
        </div>

        {/* WhatsApp Card / Row */}
        <div
          className={
            embedded
              ? "py-3.5"
              : "bg-white border border-black/[0.08] rounded-2xl p-5 space-y-4"
          }
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#25D366]/10 flex items-center justify-center shrink-0">
                <WhatsAppLogo />
              </div>
              <div>
                <div className="text-sm font-semibold text-[#1D1D1F]">WhatsApp</div>
                <div className="text-[11px] text-[#6E6E73]">
                  {status.whatsappEnabled
                    ? "Active (Cloud API connected)"
                    : status.whatsappConfigured
                    ? "Paused (token saved)"
                    : "Needs Phone ID & Token"}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {embedded && canEdit && (
                <button
                  type="button"
                  onClick={() => setActiveModal("whatsapp")}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#128C7E] hover:underline"
                >
                  <KeyRound className="w-3 h-3" />
                  Configure
                </button>
              )}
              {busy === "whatsapp" && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#86868B]" />}
              <AppleToggle
                checked={status.whatsappEnabled}
                disabled={!canEdit || busy === "whatsapp"}
                onChange={() => toggleProvider("whatsapp")}
              />
            </div>
          </div>

          {!embedded && canEdit && (
            <button
              type="button"
              onClick={() => setActiveModal("whatsapp")}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#128C7E] hover:underline"
            >
              <KeyRound className="w-3 h-3" />
              Configure Phone ID &amp; Token
            </button>
          )}
        </div>
      </div>

      {/* Credentials Modal Window */}
      {activeModal && (
        <div
          onClick={() => setActiveModal(null)}
          className="fixed inset-0 z-50 bg-black/25 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-enter w-full max-w-md bg-white rounded-2xl border border-black/[0.08] shadow-2xl p-6 space-y-5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    activeModal === "gmail" ? "bg-[#F5F5F7]" : "bg-[#25D366]/10"
                  }`}
                >
                  {activeModal === "gmail" ? <GmailLogo /> : <WhatsAppLogo />}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#1D1D1F]">
                    {activeModal === "gmail"
                      ? "Gmail SMTP Credentials"
                      : "WhatsApp Cloud API Tokens"}
                  </h3>
                  <p className="text-[11px] text-[#6E6E73]">
                    {activeModal === "gmail"
                      ? "Saved to .env (use a 16-char Google App Password)"
                      : "Saved to .env from Meta for Developers → API Setup"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1.5 rounded-full bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeModal === "gmail" ? (
              <form onSubmit={(e) => saveCredentials("gmail", e)} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#6E6E73] mb-1">
                    GMAIL_USER
                  </label>
                  <input
                    type="email"
                    required
                    suppressHydrationWarning
                    value={gmailUser}
                    onChange={(e) => setGmailUser(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full rounded-xl border border-black/[0.08] bg-[#FBFBFD] px-3.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6E6E73] mb-1">
                    GMAIL_APP_PASSWORD
                  </label>
                  <input
                    type="password"
                    required
                    suppressHydrationWarning
                    value={gmailPass}
                    onChange={(e) => setGmailPass(e.target.value)}
                    placeholder="xxxx xxxx xxxx xxxx"
                    className="w-full rounded-xl border border-black/[0.08] bg-[#FBFBFD] px-3.5 py-2 text-xs font-mono"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-4 py-2 rounded-xl bg-[#F5F5F7] text-xs font-medium text-[#1D1D1F]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busy === "gmail"}
                    className="px-4 py-2 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-semibold"
                  >
                    {busy === "gmail" ? "Saving..." : "Save to .env & Turn On"}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={(e) => saveCredentials("whatsapp", e)} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#6E6E73] mb-1">
                    WHATSAPP_PHONE_NUMBER_ID
                  </label>
                  <input
                    type="text"
                    required
                    suppressHydrationWarning
                    value={waPhoneId}
                    onChange={(e) => setWaPhoneId(e.target.value)}
                    placeholder="e.g. 123456789012345"
                    className="w-full rounded-xl border border-black/[0.08] bg-[#FBFBFD] px-3.5 py-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6E6E73] mb-1">
                    WHATSAPP_ACCESS_TOKEN
                  </label>
                  <input
                    type="password"
                    required
                    suppressHydrationWarning
                    value={waToken}
                    onChange={(e) => setWaToken(e.target.value)}
                    placeholder="EAAG..."
                    className="w-full rounded-xl border border-black/[0.08] bg-[#FBFBFD] px-3.5 py-2 text-xs font-mono"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-4 py-2 rounded-xl bg-[#F5F5F7] text-xs font-medium text-[#1D1D1F]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busy === "whatsapp"}
                    className="px-4 py-2 rounded-xl bg-[#128C7E] hover:bg-[#0E7468] text-white text-xs font-semibold"
                  >
                    {busy === "whatsapp" ? "Saving..." : "Save to .env & Turn On"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
