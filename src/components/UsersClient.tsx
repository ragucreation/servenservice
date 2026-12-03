"use client";

import { useMemo, useState } from "react";
import { Briefcase, Lock, PenLine, Search, ShieldCheck, Trash2, UserPlus, X } from "lucide-react";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  title: string;
  active: boolean;
}

const ROLE_META: Record<
  string,
  {
    label: string;
    badgeClass: string;
    accentClass: string;
    Icon: typeof ShieldCheck;
  }
> = {
  admin: {
    label: "Admin",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    accentClass: "bg-[#0E7C5B]",
    Icon: ShieldCheck,
  },
  editor: {
    label: "Editor",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200/80",
    accentClass: "bg-sky-500",
    Icon: PenLine,
  },
  consultant: {
    label: "Consultant",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200/80",
    accentClass: "bg-amber-500",
    Icon: Briefcase,
  },
};

export function UsersClient({
  initialUsers,
  canManage,
  currentUserId,
}: {
  initialUsers: UserRow[];
  canManage: boolean;
  currentUserId: string;
}) {
  const [users, setUsers] = useState(initialUsers);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("consultant");
  const [title, setTitle] = useState("ESG Consultant");
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isNewUserOpen, setIsNewUserOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "admin" | "editor" | "consultant">("all");

  const counts = useMemo(() => {
    const admin = users.filter((u) => u.role === "admin").length;
    const editor = users.filter((u) => u.role === "editor").length;
    const consultant = users.filter((u) => u.role === "consultant").length;
    const active = users.filter((u) => u.active).length;
    return { total: users.length, admin, editor, consultant, active };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.title.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter]);

  async function addUser(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role, title }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.user) {
        setUsers((prev) => [...prev, data.user]);
        setName("");
        setEmail("");
        setPassword("");
        setRole("consultant");
        setTitle("ESG Consultant");
        setIsNewUserOpen(false);
        setSuccessMsg(`Created ${data.user.role} account for ${data.user.email}.`);
      } else {
        setError(data?.error ?? "Failed to create user.");
      }
    } catch {
      setError("Network error while creating user.");
    } finally {
      setSubmitting(false);
    }
  }

  async function updateUser(id: string, patch: { role?: string; active?: boolean }) {
    setError(null);
    setSuccessMsg(null);
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.user) {
      setUsers((prev) => prev.map((u) => (u.id === id ? data.user : u)));
    } else {
      setError(data?.error ?? "Failed to update user.");
    }
  }

  async function deleteUser(id: string) {
    setError(null);
    const res = await fetch("/api/admin/users", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok) {
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } else {
      setError(data?.error ?? "Failed to delete user.");
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-3 gap-x-6 gap-y-2 text-[11px] font-normal text-[#6B7B73] leading-relaxed">
        <div className="flex items-start gap-2">
          <ShieldCheck className="w-3.5 h-3.5 text-[#7A8B82] shrink-0 mt-0.5" />
          <span>
            Admin: Full access to CRM, CMS, Settings, Users &amp; Roles, Rollbacks, and Deletions.
          </span>
        </div>
        <div className="flex items-start gap-2">
          <PenLine className="w-3.5 h-3.5 text-[#7A8B82] shrink-0 mt-0.5" />
          <span>
            Editor: Manages CMS Pages, Services, Blog, Team, Media, Form Options, Drafts &amp; Publishing.
          </span>
        </div>
        <div className="flex items-start gap-2">
          <Briefcase className="w-3.5 h-3.5 text-[#7A8B82] shrink-0 mt-0.5" />
          <span>
            Consultant: Manages CRM Leads, Companies, Contacts, Projects, Compliance Calendar &amp; Proposals.
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 bg-[#ECEFEB] p-1 rounded-full">
          {(
            [
              { key: "all", label: "All", count: counts.total },
              { key: "admin", label: "Admin", count: counts.admin },
              { key: "editor", label: "Editor", count: counts.editor },
              { key: "consultant", label: "Consultant", count: counts.consultant },
            ] as const
          ).map((tab) => {
            const active = roleFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setRoleFilter(tab.key)}
                className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs transition-all ${active
                  ? "bg-white text-[#0B1F17] font-semibold shadow-xs"
                  : "text-[#5E6E66] hover:text-[#0B1F17] font-medium"
                  }`}
              >
                <span>{tab.label}</span>
                <span className="text-[11px] text-[#7A8B82] font-normal">
                  ({tab.count})
                </span>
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
              placeholder="Filter by name, email, title..."
              className="w-60 rounded-full border border-[#E2E8E4] bg-white pl-9 pr-4 py-1.5 text-xs text-[#0B1F17] placeholder:text-[#8A9891] shadow-2xs focus:outline-none focus:border-[#0E7C5B]"
            />
          </div>
          {canManage && (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setIsNewUserOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0E7C5B] hover:bg-[#0B664B] text-white text-xs font-semibold transition-colors shadow-2xs"
            >
              <UserPlus className="w-3.5 h-3.5" />
              New User
            </button>
          )}
        </div>
      </div>

      {successMsg && (
        <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5">
          {successMsg}
        </div>
      )}
      {!isNewUserOpen && error && (
        <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
          {error}
        </div>
      )}

      {canManage && isNewUserOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-user-title"
        >
          <div className="w-full max-w-md bg-white border border-[#DCE4DF] rounded-2xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#EEF2EF]">
              <h2 id="new-user-title" className="text-sm font-semibold text-[#0B1F17]">
                New User
              </h2>
              <button
                type="button"
                onClick={() => setIsNewUserOpen(false)}
                aria-label="Close"
                className="p-1 rounded-lg text-[#5E6E66] hover:bg-[#F3F6F4]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={addUser} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-medium mb-1">Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="w-full rounded-lg border border-[#CBD6D0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@company.com"
                  className="w-full rounded-lg border border-[#CBD6D0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Min 6 chars"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-[#CBD6D0] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Title</label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD6D0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD6D0] px-3 py-2 text-sm bg-white"
                  >
                    <option value="admin">Admin</option>
                    <option value="editor">Editor</option>
                    <option value="consultant">Consultant</option>
                  </select>
                </div>
              </div>
              {error && (
                <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </div>
              )}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewUserOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#CBD6D0] text-xs font-medium text-[#4B5B53] hover:bg-[#F7F9F8]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0E7C5B] text-white text-xs font-semibold disabled:opacity-60"
                >
                  <UserPlus className="w-4 h-4" />
                  {submitting ? "Creating..." : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white border border-[#E5EAE7] rounded-2xl overflow-hidden shadow-2xs divide-y divide-[#F0F3F1]">
        {filteredUsers.length === 0 ? (
          <div className="px-6 py-10 text-center text-xs text-[#6B7B73]">
            No team members match your filter.
          </div>
        ) : (
          filteredUsers.map((u) => {
            const isSelf = u.id === currentUserId;
            const isAdmin = u.role === "admin";
            const meta = ROLE_META[u.role] ?? ROLE_META.consultant;
            const RoleIcon = meta.Icon;
            return (
              <div
                key={u.id}
                className="relative flex flex-wrap items-center justify-between gap-4 px-5 py-4 pl-6 hover:bg-[#FAFBF9] transition-colors"
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-2 bottom-2 w-1 rounded-r-full ${meta.accentClass}`}
                />

                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-semibold text-[#0B1F17] tracking-tight">
                      {u.name}
                    </span>
                    {u.title && (
                      <span className="text-xs text-[#7A8B82]">· {u.title}</span>
                    )}
                    {isSelf && (
                      <span className="px-2 py-0.5 rounded-full bg-[#EFF6F2] text-[10px] font-semibold text-[#0E7C5B]">
                        You
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#6B7B73]">{u.email}</div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-medium ${meta.badgeClass}`}
                  >
                    <RoleIcon className="w-3 h-3" />
                    {meta.label}
                  </span>

                  {canManage && !isAdmin && !isSelf ? (
                    <button
                      type="button"
                      onClick={() => updateUser(u.id, { active: !u.active })}
                      title={u.active ? "Click to disable account" : "Click to activate account"}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium transition-colors ${u.active
                        ? "bg-[#F1F5F3] text-[#0B1F17] hover:bg-[#E4ECE8]"
                        : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                        }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${u.active ? "bg-emerald-500" : "bg-gray-400"
                          }`}
                      />
                      {u.active ? "Active" : "Disabled"}
                    </button>
                  ) : (
                    <span
                      title={isAdmin ? "Admin accounts are protected and cannot be disabled" : undefined}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium ${u.active
                        ? "bg-[#F1F5F3] text-[#0B1F17]"
                        : "bg-gray-100 text-gray-500"
                        }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${u.active ? "bg-emerald-500" : "bg-gray-400"
                          }`}
                      />
                      {u.active ? "Active" : "Disabled"}
                      {isAdmin && <Lock className="w-2.5 h-2.5 text-[#7A8B82]" />}
                    </span>
                  )}

                  {canManage && !isSelf && (
                    <button
                      type="button"
                      onClick={() => deleteUser(u.id)}
                      aria-label={`Delete ${u.name}`}
                      title={`Delete ${u.name}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
