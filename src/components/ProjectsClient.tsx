"use client";

import { useState } from "react";
import { Plus, CheckCircle2, Circle, CalendarClock } from "lucide-react";

interface ProjectTask {
  id: string;
  title: string;
  status: string;
  priority: string;
}

interface ProjectCompliance {
  id: string;
  title: string;
  framework: string;
  dueDate: string;
  status: string;
}

interface ProjectItem {
  id: string;
  code: string;
  name: string;
  framework: string;
  status: string;
  progress: number;
  description: string | null;
  company: { id: string; name: string };
  owner: { id: string; name: string } | null;
  tasks: ProjectTask[];
  complianceEvents: ProjectCompliance[];
}

export function ProjectsClient({
  initialProjects,
  companies,
  canEdit,
}: {
  initialProjects: ProjectItem[];
  companies: { id: string; name: string }[];
  canEdit: boolean;
}) {
  const [projects, setProjects] = useState(initialProjects);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [companyId, setCompanyId] = useState(companies[0]?.id ?? "");
  const [framework, setFramework] = useState("BRSR");
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>({});

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/crm/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, companyId, framework }),
    });
    if (res.ok) {
      const { project } = await res.json();
      setProjects((prev) => [{ ...project, tasks: [], complianceEvents: [] }, ...prev]);
      setName("");
      setShowForm(false);
    }
  }

  async function updateStatus(id: string, status: string, progress: number) {
    const res = await fetch("/api/crm/projects", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, progress, status }),
    });
    if (res.ok) {
      setProjects((prev) =>
        prev.map((p) => (p.id === id ? { ...p, progress, status } : p))
      );
    }
  }

  async function addMilestone(projectId: string) {
    const title = (milestoneInputs[projectId] ?? "").trim();
    if (!title) return;
    const res = await fetch("/api/crm/projects/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, title }),
    });
    if (res.ok) {
      const { task, project } = await res.json();
      setMilestoneInputs((prev) => ({ ...prev, [projectId]: "" }));
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? {
                ...p,
                tasks: [...p.tasks, task],
                progress: project?.progress ?? p.progress,
                status: project?.status ?? p.status,
              }
            : p
        )
      );
    }
  }

  async function toggleItem(
    projectId: string,
    kind: "task" | "compliance",
    id: string,
    done: boolean
  ) {
    const res = await fetch("/api/crm/projects/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, kind, id, done }),
    });
    if (res.ok) {
      const { project } = await res.json();
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId) return p;
          return {
            ...p,
            progress: project?.progress ?? p.progress,
            status: project?.status ?? p.status,
            tasks:
              kind === "task"
                ? p.tasks.map((t) =>
                    t.id === id ? { ...t, status: done ? "done" : "open" } : t
                  )
                : p.tasks,
            complianceEvents:
              kind === "compliance"
                ? p.complianceEvents.map((ev) =>
                    ev.id === id
                      ? { ...ev, status: done ? "completed" : "upcoming" }
                      : ev
                  )
                : p.complianceEvents,
          };
        })
      );
    }
  }

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {canEdit && (
        <div className="flex justify-end">
          <button
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#007AFF] text-white text-xs font-semibold hover:bg-[#0066D6] transition-colors"
          >
            <Plus className="w-4 h-4" /> New ESG Project
          </button>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={createProject}
          className="animate-enter bg-white border border-black/[0.06] rounded-2xl p-5 grid sm:grid-cols-4 gap-3 items-end"
        >
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#6E6E73] mb-1">
              Project Name
            </label>
            <input
              required
              suppressHydrationWarning
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. FY26 CSRD Double Materiality"
              className="w-full rounded-xl border border-black/[0.08] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#6E6E73] mb-1">
              Company
            </label>
            <select
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
              className="w-full rounded-xl border border-black/[0.08] px-3 py-2 text-xs bg-white"
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <select
              value={framework}
              onChange={(e) => setFramework(e.target.value)}
              className="w-full rounded-xl border border-black/[0.08] px-3 py-2 text-xs bg-white"
            >
              <option value="BRSR">BRSR</option>
              <option value="CSRD">CSRD</option>
              <option value="GRI">GRI</option>
              <option value="ISO 14064">ISO 14064</option>
              <option value="ESG Training">ESG Training</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#007AFF] text-white text-xs font-semibold shrink-0"
            >
              Create
            </button>
          </div>
        </form>
      )}

      <div className="grid md:grid-cols-2 gap-5">
        {projects.map((proj) => {
          const totalMilestones = proj.tasks.length + proj.complianceEvents.length;
          const doneMilestones =
            proj.tasks.filter((t) => t.status === "done").length +
            proj.complianceEvents.filter((e) => e.status === "completed").length;

          return (
            <div
              key={proj.id}
              className="bg-white border border-black/[0.06] rounded-2xl p-6 space-y-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono text-[#007AFF] font-semibold">
                    {proj.code} · {proj.framework}
                  </span>
                  <h3 className="text-base font-semibold text-[#1D1D1F] mt-0.5">
                    {proj.name}
                  </h3>
                  <p className="text-xs text-[#6E6E73]">
                    {proj.company.name} · Owner: {proj.owner?.name ?? "Unassigned"}
                  </p>
                </div>

                {canEdit ? (
                  <select
                    value={proj.status}
                    onChange={(e) =>
                      updateStatus(proj.id, e.target.value, proj.progress)
                    }
                    className="rounded-full border border-black/[0.08] bg-[#F5F5F7] px-3 py-1 text-[11px] font-medium capitalize text-[#1D1D1F]"
                  >
                    <option value="discovery">discovery</option>
                    <option value="in_progress">in_progress</option>
                    <option value="audit">audit</option>
                    <option value="completed">completed</option>
                  </select>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F5F5F7] capitalize">
                    {proj.status.replace("_", " ")}
                  </span>
                )}
              </div>

              {proj.description && (
                <p className="text-xs text-[#424245] leading-relaxed">
                  {proj.description}
                </p>
              )}

              {/* Automatic Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#6E6E73]">
                    {totalMilestones > 0
                      ? `Milestones (${doneMilestones} / ${totalMilestones} completed)`
                      : "Overall Progress"}
                  </span>
                  <span className="font-semibold text-[#1D1D1F]">{proj.progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#EFEFF2] overflow-hidden">
                  <div
                    className="h-full bg-[#007AFF] rounded-full transition-[width] duration-300"
                    style={{ width: `${proj.progress}%` }}
                  />
                </div>
              </div>

              {/* Interactive Milestones & Compliance Checklist */}
              <div className="pt-2 border-t border-black/[0.06] space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73]">
                  Deliverables &amp; Compliance Checkpoints
                </div>

                {totalMilestones === 0 && (
                  <p className="text-xs text-[#86868B] italic">
                    Add a milestone below to auto-track progress.
                  </p>
                )}

                <div className="space-y-1.5">
                  {proj.complianceEvents.map((ev) => {
                    const isDone = ev.status === "completed";
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        disabled={!canEdit}
                        onClick={() =>
                          toggleItem(proj.id, "compliance", ev.id, !isDone)
                        }
                        className="w-full flex items-center justify-between gap-2 text-left px-3 py-2 rounded-xl bg-[#FBFBFD] hover:bg-[#F5F5F7] border border-black/[0.05] text-xs transition-colors"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-[#34C759] shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-[#86868B] shrink-0" />
                          )}
                          <span
                            className={`truncate ${
                              isDone ? "line-through text-[#86868B]" : "text-[#1D1D1F]"
                            }`}
                          >
                            {ev.title}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#FF9500] shrink-0">
                          <CalendarClock className="w-3 h-3" />
                          {new Date(ev.dueDate).toISOString().slice(0, 10)}
                        </span>
                      </button>
                    );
                  })}

                  {proj.tasks.map((t) => {
                    const isDone = t.status === "done";
                    return (
                      <button
                        key={t.id}
                        type="button"
                        disabled={!canEdit}
                        onClick={() => toggleItem(proj.id, "task", t.id, !isDone)}
                        className="w-full flex items-center justify-between gap-2 text-left px-3 py-2 rounded-xl bg-[#FBFBFD] hover:bg-[#F5F5F7] border border-black/[0.05] text-xs transition-colors"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-[#34C759] shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-[#86868B] shrink-0" />
                          )}
                          <span
                            className={`truncate ${
                              isDone ? "line-through text-[#86868B]" : "text-[#1D1D1F]"
                            }`}
                          >
                            {t.title}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {canEdit && (
                  <div className="flex gap-2 pt-1">
                    <input
                      suppressHydrationWarning
                      value={milestoneInputs[proj.id] ?? ""}
                      onChange={(e) =>
                        setMilestoneInputs((prev) => ({
                          ...prev,
                          [proj.id]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addMilestone(proj.id);
                        }
                      }}
                      placeholder="Add deliverable milestone..."
                      className="flex-1 rounded-xl border border-black/[0.08] bg-[#FBFBFD] px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#007AFF]/25"
                    />
                    <button
                      type="button"
                      onClick={() => addMilestone(proj.id)}
                      className="px-3 py-1.5 rounded-xl bg-[#F5F5F7] hover:bg-[#E8E8ED] text-xs font-semibold text-[#1D1D1F]"
                    >
                      Add
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
