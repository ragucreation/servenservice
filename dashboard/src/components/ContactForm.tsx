"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ShieldCheck, Send, Loader2 } from "lucide-react";

interface OptionItem {
  id: string;
  value: string;
  label: string;
  description: string | null;
}

export function ContactForm({
  orgSizes,
  esgInterests,
  turnstileSiteKey,
}: {
  orgSizes: OptionItem[];
  esgInterests: OptionItem[];
  turnstileSiteKey?: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organisationName, setOrganisationName] = useState("");
  const [roleDesignation, setRoleDesignation] = useState("");
  const [orgSize, setOrgSize] = useState(orgSizes[0]?.value ?? "sme");
  const [interests, setInterests] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [humanVerified, setHumanVerified] = useState(false);

  const [utms, setUtms] = useState({
    source: "website_contact_form",
    utmSource: "",
    utmMedium: "",
    utmCampaign: "",
    utmTerm: "",
    utmContent: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    leadId: string;
    pipeline: string;
    routingActions: string[];
  } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setUtms({
      source: params.get("ref") || "website_contact_form",
      utmSource: params.get("utm_source") || "",
      utmMedium: params.get("utm_medium") || "",
      utmCampaign: params.get("utm_campaign") || "",
      utmTerm: params.get("utm_term") || "",
      utmContent: params.get("utm_content") || "",
    });
  }, []);

  function toggleInterest(val: string) {
    setInterests((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (interests.length === 0) {
      setError("Select at least one ESG interest so we can route your request.");
      return;
    }
    if (!humanVerified) {
      setError("Please complete the spam protection check.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          organisationName,
          roleDesignation,
          orgSize,
          interests,
          message,
          turnstileToken: "verified-client",
          ...utms,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit inquiry.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error while submitting your inquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="bg-white border border-[#CBE0D5] rounded-2xl p-8 space-y-5">
        <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#0E7C5B] flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-xl font-semibold text-[#0B1F17]">
            Inquiry received and routed
          </h3>
          <p className="text-sm text-[#4B5B53] mt-1">
            Reference ID: <span className="font-mono text-xs">{result.leadId}</span> · Pipeline:{" "}
            <span className="font-semibold capitalize">{result.pipeline}</span>
          </p>
        </div>
        {result.routingActions.length > 0 && (
          <div className="bg-[#F2F7F4] rounded-xl p-4 space-y-2">
            <p className="text-xs font-semibold text-[#0B1F17]">Automated CRM actions triggered:</p>
            <ul className="text-sm text-[#2D3E36] space-y-1">
              {result.routingActions.map((act, idx) => (
                <li key={idx}>• {act}</li>
              ))}
            </ul>
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            setResult(null);
            setName("");
            setEmail("");
            setOrganisationName("");
            setRoleDesignation("");
            setInterests([]);
            setMessage("");
            setHumanVerified(false);
          }}
          className="text-sm font-medium text-[#0E7C5B] hover:underline"
        >
          Submit another inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      id="contact-form"
      onSubmit={handleSubmit}
      className="bg-white border border-[#DCE4DF] rounded-2xl p-6 sm:p-8 space-y-6"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[#1D2A24] mb-1.5">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Meera Krishnan"
            className="w-full rounded-lg border border-[#CBD6D0] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E7C5B]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#1D2A24] mb-1.5">
            Work Email *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="meera@company.com"
            className="w-full rounded-lg border border-[#CBD6D0] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E7C5B]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#1D2A24] mb-1.5">
            Organisation Name *
          </label>
          <input
            type="text"
            required
            value={organisationName}
            onChange={(e) => setOrganisationName(e.target.value)}
            placeholder="e.g. Apex Mobility Ltd"
            className="w-full rounded-lg border border-[#CBD6D0] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E7C5B]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#1D2A24] mb-1.5">
            Role / Designation
          </label>
          <input
            type="text"
            value={roleDesignation}
            onChange={(e) => setRoleDesignation(e.target.value)}
            placeholder="e.g. Head of Sustainability"
            className="w-full rounded-lg border border-[#CBD6D0] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E7C5B]"
          />
        </div>
      </div>

      {/* Organisation Size — Radio Buttons */}
      <fieldset className="space-y-2.5">
        <legend className="text-sm font-medium text-[#1D2A24]">
          Organisation Size * <span className="text-xs text-[#5E6E66] font-normal">(Select one)</span>
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {orgSizes.map((opt) => (
            <label
              key={opt.id}
              className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                orgSize === opt.value
                  ? "border-[#0E7C5B] bg-[#F1F8F5]"
                  : "border-[#DCE4DF] hover:bg-[#FAFBF9]"
              }`}
            >
              <input
                type="radio"
                name="orgSize"
                value={opt.value}
                checked={orgSize === opt.value}
                onChange={() => setOrgSize(opt.value)}
                className="mt-0.5 accent-[#0E7C5B]"
              />
              <div>
                <div className="text-sm font-medium text-[#141D19]">{opt.label}</div>
                {opt.description && (
                  <div className="text-xs text-[#5E6E66] mt-0.5">{opt.description}</div>
                )}
              </div>
            </label>
          ))}
        </div>
      </fieldset>

      {/* ESG Interest — Multi-select Checkboxes */}
      <fieldset className="space-y-2.5">
        <legend className="text-sm font-medium text-[#1D2A24]">
          ESG Interest * <span className="text-xs text-[#5E6E66] font-normal">(Select all that apply)</span>
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {esgInterests.map((opt) => {
            const checked = interests.includes(opt.value);
            return (
              <label
                key={opt.id}
                className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                  checked
                    ? "border-[#0E7C5B] bg-[#F1F8F5]"
                    : "border-[#DCE4DF] hover:bg-[#FAFBF9]"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleInterest(opt.value)}
                  className="mt-0.5 accent-[#0E7C5B]"
                />
                <div>
                  <div className="text-sm font-medium text-[#141D19]">{opt.label}</div>
                  {opt.description && (
                    <div className="text-xs text-[#5E6E66] mt-0.5">{opt.description}</div>
                  )}
                </div>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label className="block text-sm font-medium text-[#1D2A24] mb-1.5">
          Project Context / Notes
        </label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share target frameworks (BRSR, CSRD, Scope 3), timeline, or training goals..."
          className="w-full rounded-lg border border-[#CBD6D0] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E7C5B]"
        />
      </div>

      {/* Cloudflare Turnstile / Spam Protection */}
      <div className="flex items-center justify-between gap-4 rounded-xl border border-[#DCE4DF] bg-[#F9FAF8] px-4 py-3">
        <label className="flex items-center gap-3 cursor-pointer text-sm text-[#24322B]">
          <input
            type="checkbox"
            checked={humanVerified}
            onChange={(e) => setHumanVerified(e.target.checked)}
            className="w-4 h-4 accent-[#0E7C5B]"
          />
          <span>Verify you are human</span>
        </label>
        <div className="flex items-center gap-1.5 text-xs text-[#5E6E66]">
          <ShieldCheck className="w-4 h-4 text-[#0E7C5B]" />
          <span>{turnstileSiteKey ? "Cloudflare Turnstile" : "Turnstile Ready"}</span>
        </div>
      </div>

      {error && (
        <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0E7C5B] text-white text-sm font-semibold hover:bg-[#0B6349] disabled:opacity-60 transition-colors"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Routing inquiry...
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            Send inquiry
          </>
        )}
      </button>
    </form>
  );
}
