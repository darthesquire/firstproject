"use client";

import { useState, useMemo } from "react";
import { projects, users, todos } from "@/lib/store";
import { Project, ProjectStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { format, parseISO } from "date-fns";
import {
  FolderKanban,
  LayoutGrid,
  List,
  Plus,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  PauseCircle,
  Archive,
  BarChart3,
  TrendingUp,
  ListTodo,
  X,
  ChevronDown,
  Check,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Status helpers
// ---------------------------------------------------------------------------

const STATUS_CONFIG: Record<
  ProjectStatus,
  { label: string; color: string; bg: string; icon: React.ReactNode }
> = {
  active: {
    label: "Active",
    color: "text-emerald-700",
    bg: "bg-emerald-50 border-emerald-200",
    icon: <Clock className="h-3 w-3" />,
  },
  "on-hold": {
    label: "On Hold",
    color: "text-amber-700",
    bg: "bg-amber-50 border-amber-200",
    icon: <PauseCircle className="h-3 w-3" />,
  },
  completed: {
    label: "Completed",
    color: "text-blue-700",
    bg: "bg-blue-50 border-blue-200",
    icon: <CheckCircle2 className="h-3 w-3" />,
  },
  archived: {
    label: "Archived",
    color: "text-gray-500",
    bg: "bg-gray-50 border-gray-200",
    icon: <Archive className="h-3 w-3" />,
  },
};

type FilterTab = "all" | ProjectStatus;

const PRESET_COLORS = [
  "#6366f1",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#8b5cf6",
  "#ef4444",
  "#06b6d4",
  "#f97316",
  "#14b8a6",
  "#a855f7",
  "#0ea5e9",
  "#84cc16",
];

// ---------------------------------------------------------------------------
// Helper to get user by id
// ---------------------------------------------------------------------------
function getUserById(id: string) {
  return users.find((u) => u.id === id);
}

// ---------------------------------------------------------------------------
// StatusBadge
// ---------------------------------------------------------------------------
function StatusBadge({ status }: { status: ProjectStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        cfg.bg,
        cfg.color
      )}
    >
      {cfg.icon}
      {cfg.label}
    </span>
  );
}

// ---------------------------------------------------------------------------
// AvatarStack
// ---------------------------------------------------------------------------
function AvatarStack({
  memberIds,
  max = 4,
}: {
  memberIds: string[];
  max?: number;
}) {
  const visible = memberIds.slice(0, max);
  const overflow = memberIds.length - max;

  return (
    <div className="flex -space-x-2">
      {visible.map((id) => {
        const user = getUserById(id);
        if (!user) return null;
        return (
          <div
            key={id}
            title={user.name}
            className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-primary text-[10px] font-bold text-primary-foreground shadow-sm"
          >
            {user.avatar}
          </div>
        );
      })}
      {overflow > 0 && (
        <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-muted text-[10px] font-semibold text-muted-foreground shadow-sm">
          +{overflow}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ProgressBar
// ---------------------------------------------------------------------------
function ProgressBar({
  progress,
  color,
  size = "md",
}: {
  progress: number;
  color: string;
  size?: "sm" | "md";
}) {
  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-full bg-muted",
        size === "sm" ? "h-1.5" : "h-2"
      )}
    >
      <div
        className="h-full rounded-full transition-all duration-500 ease-out"
        style={{ width: `${progress}%`, backgroundColor: color }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// StatCard
// ---------------------------------------------------------------------------
function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  accent?: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center gap-4">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: accent ? `${accent}18` : undefined }}
        >
          <span style={{ color: accent }}>{icon}</span>
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold tracking-tight text-card-foreground">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Grid Card
// ---------------------------------------------------------------------------
function ProjectGridCard({ project }: { project: Project }) {
  const members = project.memberIds
    .map(getUserById)
    .filter(Boolean);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      {/* Colored top border */}
      <div className="h-1.5 w-full" style={{ backgroundColor: project.color }} />

      <div className="flex flex-1 flex-col gap-4 p-5">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-base font-semibold text-card-foreground group-hover:text-primary transition-colors">
              {project.name}
            </h3>
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground leading-relaxed">
              {project.description}
            </p>
          </div>
          <StatusBadge status={project.status} />
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-muted-foreground">Progress</span>
            <span className="font-semibold text-card-foreground">
              {project.progress}%
            </span>
          </div>
          <ProgressBar progress={project.progress} color={project.color} />
        </div>

        {/* Task count */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ListTodo className="h-4 w-4" />
          <span>
            <span className="font-semibold text-card-foreground">
              {project.completedTodoCount}
            </span>
            /{project.todoCount} tasks completed
          </span>
        </div>

        {/* Divider */}
        <div className="border-t border-border" />

        {/* Footer */}
        <div className="flex items-center justify-between">
          <AvatarStack memberIds={project.memberIds} />

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="h-3.5 w-3.5" />
            <span>
              {format(parseISO(project.startDate), "MMM d")}
              {project.endDate
                ? ` - ${format(parseISO(project.endDate), "MMM d, yyyy")}`
                : " - Ongoing"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// List Row
// ---------------------------------------------------------------------------
function ProjectListRow({ project }: { project: Project }) {
  return (
    <div className="group flex items-center gap-4 rounded-xl border border-border bg-card px-5 py-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
      {/* Color dot */}
      <div
        className="h-3 w-3 shrink-0 rounded-full shadow-sm"
        style={{ backgroundColor: project.color }}
      />

      {/* Name + description */}
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-semibold text-card-foreground group-hover:text-primary transition-colors">
          {project.name}
        </h3>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {project.description}
        </p>
      </div>

      {/* Status */}
      <div className="hidden shrink-0 sm:block">
        <StatusBadge status={project.status} />
      </div>

      {/* Progress */}
      <div className="hidden w-36 shrink-0 items-center gap-3 md:flex">
        <ProgressBar
          progress={project.progress}
          color={project.color}
          size="sm"
        />
        <span className="w-10 text-right text-xs font-semibold text-card-foreground">
          {project.progress}%
        </span>
      </div>

      {/* Tasks */}
      <div className="hidden shrink-0 items-center gap-1.5 text-xs text-muted-foreground lg:flex">
        <ListTodo className="h-3.5 w-3.5" />
        <span>
          {project.completedTodoCount}/{project.todoCount}
        </span>
      </div>

      {/* Members */}
      <div className="hidden shrink-0 xl:block">
        <AvatarStack memberIds={project.memberIds} max={3} />
      </div>

      {/* Dates */}
      <div className="hidden shrink-0 items-center gap-1.5 text-xs text-muted-foreground xl:flex">
        <Calendar className="h-3.5 w-3.5" />
        <span>
          {format(parseISO(project.startDate), "MMM d")}
          {project.endDate
            ? ` - ${format(parseISO(project.endDate), "MMM d")}`
            : ""}
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// New Project Form
// ---------------------------------------------------------------------------
function NewProjectForm({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [memberDropdownOpen, setMemberDropdownOpen] = useState(false);

  function toggleMember(id: string) {
    setSelectedMembers((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // In a real app this would persist; here we just close the form.
    onClose();
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-lg transition-all animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <h2 className="text-lg font-semibold text-card-foreground">
          Create New Project
        </h2>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-card-foreground"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 p-6">
        {/* Name */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-card-foreground">
            Project Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Website Redesign"
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition"
            required
          />
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-card-foreground">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief project description..."
            rows={3}
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition resize-none"
          />
        </div>

        {/* Color Picker */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-card-foreground">
            Project Color
          </label>
          <div className="flex flex-wrap gap-2">
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={cn(
                  "h-8 w-8 rounded-full border-2 transition-all duration-200 hover:scale-110",
                  color === c
                    ? "border-card-foreground scale-110 shadow-md"
                    : "border-transparent"
                )}
                style={{ backgroundColor: c }}
              >
                {color === c && (
                  <Check className="mx-auto h-4 w-4 text-white drop-shadow" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Dates */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-card-foreground">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-card-foreground">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition"
            />
          </div>
        </div>

        {/* Member Selection */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-card-foreground">
            Team Members
          </label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setMemberDropdownOpen(!memberDropdownOpen)}
              className="flex w-full items-center justify-between rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground transition hover:border-primary/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <span className={cn(selectedMembers.length === 0 && "text-muted-foreground")}>
                {selectedMembers.length === 0
                  ? "Select team members..."
                  : `${selectedMembers.length} member${selectedMembers.length > 1 ? "s" : ""} selected`}
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-muted-foreground transition-transform",
                  memberDropdownOpen && "rotate-180"
                )}
              />
            </button>

            {memberDropdownOpen && (
              <div className="absolute z-10 mt-1.5 w-full rounded-lg border border-border bg-card shadow-lg">
                {users.map((user) => {
                  const selected = selectedMembers.includes(user.id);
                  return (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => toggleMember(user.id)}
                      className={cn(
                        "flex w-full items-center gap-3 px-3.5 py-2.5 text-sm transition-colors hover:bg-muted first:rounded-t-lg last:rounded-b-lg",
                        selected && "bg-accent/50"
                      )}
                    >
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                        {user.avatar}
                      </div>
                      <div className="flex-1 text-left">
                        <p className="font-medium text-card-foreground">
                          {user.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {user.role}
                        </p>
                      </div>
                      {selected && (
                        <Check className="h-4 w-4 text-primary" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Selected members chips */}
          {selectedMembers.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {selectedMembers.map((id) => {
                const user = getUserById(id);
                if (!user) return null;
                return (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground"
                  >
                    {user.name}
                    <button
                      type="button"
                      onClick={() => toggleMember(id)}
                      className="ml-0.5 rounded-full p-0.5 transition-colors hover:bg-primary/20"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-card-foreground"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:opacity-90 hover:shadow-md active:scale-[0.98]"
          >
            Create Project
          </button>
        </div>
      </form>
    </div>
  );
}

// ===========================================================================
// Main Page
// ===========================================================================
export default function ProjectsPage() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showNewForm, setShowNewForm] = useState(false);

  // ---- Derived data ----
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: projects.length };
    for (const p of projects) {
      counts[p.status] = (counts[p.status] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredProjects = useMemo(
    () =>
      activeFilter === "all"
        ? projects
        : projects.filter((p) => p.status === activeFilter),
    [activeFilter]
  );

  const stats = useMemo(() => {
    const totalTasks = projects.reduce((s, p) => s + p.todoCount, 0);
    const completedTasks = projects.reduce(
      (s, p) => s + p.completedTodoCount,
      0
    );
    const activeCount = projects.filter((p) => p.status === "active").length;
    const completionRate =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    return { totalTasks, completedTasks, activeCount, completionRate };
  }, []);

  const filterTabs: { key: FilterTab; label: string }[] = [
    { key: "all", label: "All" },
    { key: "active", label: "Active" },
    { key: "on-hold", label: "On Hold" },
    { key: "completed", label: "Completed" },
    { key: "archived", label: "Archived" },
  ];

  // ---- Render ----
  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* ============ Page Title ============ */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <FolderKanban className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Projects
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage and track all your team projects in one place.
            </p>
          </div>
        </div>
      </div>

      {/* ============ Stats Summary ============ */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<FolderKanban className="h-5 w-5" />}
          label="Total Projects"
          value={projects.length}
          accent="#6366f1"
        />
        <StatCard
          icon={<TrendingUp className="h-5 w-5" />}
          label="Active Projects"
          value={stats.activeCount}
          accent="#10b981"
        />
        <StatCard
          icon={<BarChart3 className="h-5 w-5" />}
          label="Completion Rate"
          value={`${stats.completionRate}%`}
          accent="#8b5cf6"
        />
        <StatCard
          icon={<ListTodo className="h-5 w-5" />}
          label="Total Tasks"
          value={stats.totalTasks}
          accent="#ec4899"
        />
      </div>

      {/* ============ Toolbar: Filters + View Toggle + New Button ============ */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-1.5 rounded-lg bg-muted p-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveFilter(tab.key)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all",
                activeFilter === tab.key
                  ? "bg-card text-card-foreground shadow-sm"
                  : "text-muted-foreground hover:text-card-foreground"
              )}
            >
              {tab.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-xs font-semibold",
                  activeFilter === tab.key
                    ? "bg-primary/10 text-primary"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {statusCounts[tab.key] ?? 0}
              </span>
            </button>
          ))}
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="flex rounded-lg border border-border bg-card p-0.5">
            <button
              onClick={() => setViewMode("grid")}
              className={cn(
                "rounded-md p-2 transition-colors",
                viewMode === "grid"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-card-foreground"
              )}
              title="Grid view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={cn(
                "rounded-md p-2 transition-colors",
                viewMode === "list"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-card-foreground"
              )}
              title="List view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          {/* New Project button */}
          <button
            onClick={() => setShowNewForm(!showNewForm)}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium shadow-sm transition-all active:scale-[0.98]",
              showNewForm
                ? "bg-muted text-muted-foreground hover:bg-muted"
                : "bg-primary text-primary-foreground hover:opacity-90 hover:shadow-md"
            )}
          >
            <Plus className={cn("h-4 w-4 transition-transform", showNewForm && "rotate-45")} />
            New Project
          </button>
        </div>
      </div>

      {/* ============ New Project Form ============ */}
      {showNewForm && (
        <NewProjectForm onClose={() => setShowNewForm(false)} />
      )}

      {/* ============ Project Cards ============ */}
      {filteredProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-16 text-center">
          <FolderKanban className="h-12 w-12 text-muted-foreground/40" />
          <h3 className="mt-4 text-base font-semibold text-card-foreground">
            No projects found
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            No projects match the selected filter. Try a different status or
            create a new project.
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectGridCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredProjects.map((project) => (
            <ProjectListRow key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
