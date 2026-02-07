"use client";

import { projects, todos, calendarEvents, activities, users, kanbanCards } from "@/lib/store";
import { cn } from "@/lib/utils";
import { format, isAfter, addDays } from "date-fns";
import {
  FolderOpen,
  Clock,
  CheckCircle2,
  CalendarDays,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Activity,
  AlertCircle,
  Flag,
  Columns3,
  Users as UsersIcon,
  FileText,
  Zap,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getUserById(id: string) {
  return users.find((u) => u.id === id);
}

function getProjectById(id: string) {
  return projects.find((p) => p.id === id);
}

function relativeTime(timestamp: string): string {
  const now = new Date("2026-02-07T12:00:00");
  const then = new Date(timestamp);
  const diffMs = now.getTime() - then.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

const priorityConfig: Record<string, { label: string; className: string }> = {
  urgent: { label: "Urgent", className: "bg-red-100 text-red-700" },
  high: { label: "High", className: "bg-orange-100 text-orange-700" },
  medium: { label: "Medium", className: "bg-yellow-100 text-yellow-700" },
  low: { label: "Low", className: "bg-green-100 text-green-700" },
};

const activityTypeIcon: Record<string, typeof Activity> = {
  todo: CheckCircle2,
  project: FolderOpen,
  calendar: CalendarDays,
  kanban: Columns3,
  team: UsersIcon,
};

const eventTypeColor: Record<string, string> = {
  meeting: "#6366f1",
  deadline: "#ef4444",
  milestone: "#10b981",
  reminder: "#f59e0b",
};

// ---------------------------------------------------------------------------
// Derived data
// ---------------------------------------------------------------------------

const today = new Date("2026-02-07");
const sevenDaysLater = addDays(today, 7);

const activeProjects = projects.filter((p) => p.status === "active");
const inProgressTasks = todos.filter((t) => t.status === "in-progress");
const completedTasks = todos.filter((t) => t.status === "done");
const upcomingEvents = calendarEvents
  .filter((e) => {
    const d = new Date(e.date);
    return isAfter(d, today) || format(d, "yyyy-MM-dd") === format(today, "yyyy-MM-dd");
  })
  .filter((e) => !isAfter(new Date(e.date), sevenDaysLater))
  .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

const upcomingDeadlines = calendarEvents
  .filter((e) => {
    const d = new Date(e.date);
    return isAfter(d, today) || format(d, "yyyy-MM-dd") === format(today, "yyyy-MM-dd");
  })
  .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

const actionableTodos = todos.filter(
  (t) => t.status === "in-progress" || t.status === "todo"
);

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Welcome back! Here is an overview of your projects and tasks.
        </p>
      </div>

      {/* ----------------------------------------------------------------- */}
      {/* 1. Stats Row                                                       */}
      {/* ----------------------------------------------------------------- */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={FolderOpen}
          iconBg="bg-indigo-100"
          iconColor="text-indigo-600"
          value={activeProjects.length}
          label="Active Projects"
          trend="+2 this month"
          trendUp
        />
        <StatCard
          icon={Clock}
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
          value={inProgressTasks.length}
          label="In Progress"
          trend={`${inProgressTasks.length} of ${todos.length} tasks`}
          trendUp
        />
        <StatCard
          icon={CheckCircle2}
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
          value={completedTasks.length}
          label="Completed Tasks"
          trend={`${Math.round((completedTasks.length / todos.length) * 100)}% completion`}
          trendUp
        />
        <StatCard
          icon={CalendarDays}
          iconBg="bg-violet-100"
          iconColor="text-violet-600"
          value={upcomingEvents.length}
          label="Upcoming Events"
          trend="Next 7 days"
          trendUp={false}
          neutral
        />
      </div>

      {/* ----------------------------------------------------------------- */}
      {/* 2. Project Progress + 3. Recent Activity                           */}
      {/* ----------------------------------------------------------------- */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Project Progress — 2 cols */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-card-foreground">
              Project Progress
            </h2>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              {activeProjects.length} active
            </span>
          </div>
          <div className="space-y-6">
            {activeProjects.map((project) => (
              <ProjectRow key={project.id} project={project} />
            ))}
          </div>
        </div>

        {/* Recent Activity — 1 col */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-card-foreground">
              Recent Activity
            </h2>
            <Activity className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="space-y-4">
            {activities.slice(0, 6).map((act) => (
              <ActivityRow key={act.id} activity={act} />
            ))}
          </div>
        </div>
      </div>

      {/* ----------------------------------------------------------------- */}
      {/* 4. Upcoming Deadlines + 5. Quick Todo Overview                     */}
      {/* ----------------------------------------------------------------- */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Upcoming Deadlines */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-card-foreground">
              Upcoming Deadlines
            </h2>
            <CalendarDays className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="space-y-3">
            {upcomingDeadlines.slice(0, 8).map((event) => (
              <DeadlineRow key={event.id} event={event} />
            ))}
          </div>
        </div>

        {/* Quick Todo Overview */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-card-foreground">
              Quick Todo Overview
            </h2>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700">
              {actionableTodos.length} remaining
            </span>
          </div>
          <div className="space-y-3">
            {actionableTodos.map((todo) => (
              <TodoRow key={todo.id} todo={todo} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function StatCard({
  icon: Icon,
  iconBg,
  iconColor,
  value,
  label,
  trend,
  trendUp,
  neutral,
}: {
  icon: React.ComponentType<React.SVGProps<SVGSVGElement> & { className?: string }>;
  iconBg: string;
  iconColor: string;
  value: number;
  label: string;
  trend: string;
  trendUp: boolean;
  neutral?: boolean;
}) {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className={cn("flex h-12 w-12 items-center justify-center rounded-lg", iconBg)}>
          <Icon className={cn("h-6 w-6", iconColor)} />
        </div>
        <div
          className={cn(
            "flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
            neutral
              ? "bg-muted text-muted-foreground"
              : trendUp
              ? "bg-emerald-50 text-emerald-600"
              : "bg-red-50 text-red-600"
          )}
        >
          {neutral ? (
            <CalendarDays className="h-3 w-3" />
          ) : trendUp ? (
            <TrendingUp className="h-3 w-3" />
          ) : (
            <TrendingDown className="h-3 w-3" />
          )}
          {trend}
        </div>
      </div>
      <div className="mt-4">
        <p className="text-3xl font-bold text-card-foreground">{value}</p>
        <p className="mt-1 text-sm text-muted-foreground">{label}</p>
      </div>
      {/* Decorative accent */}
      <div
        className={cn(
          "absolute -right-3 -top-3 h-24 w-24 rounded-full opacity-[0.04] transition-opacity group-hover:opacity-[0.08]",
          iconBg
        )}
      />
    </div>
  );
}

function ProjectRow({ project }: { project: (typeof projects)[number] }) {
  const members = project.memberIds
    .map(getUserById)
    .filter(Boolean);
  const taskLabel = `${project.completedTodoCount}/${project.todoCount}`;

  return (
    <div className="group rounded-lg border border-border/60 bg-background p-4 transition-colors hover:border-border">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span
            className="h-3 w-3 shrink-0 rounded-full"
            style={{ backgroundColor: project.color }}
          />
          <span className="font-medium text-card-foreground">{project.name}</span>
        </div>
        <span className="text-sm font-semibold text-card-foreground">
          {project.progress}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${project.progress}%`,
            backgroundColor: project.color,
          }}
        />
      </div>

      {/* Bottom row: avatars + task count */}
      <div className="mt-3 flex items-center justify-between">
        <div className="flex -space-x-2">
          {members.map((member) =>
            member ? (
              <div
                key={member.id}
                title={member.name}
                className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-primary text-[10px] font-bold text-primary-foreground"
              >
                {member.avatar}
              </div>
            ) : null
          )}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>{taskLabel} tasks</span>
        </div>
      </div>
    </div>
  );
}

function ActivityRow({ activity }: { activity: (typeof activities)[number] }) {
  const user = getUserById(activity.userId);
  const TypeIcon = activityTypeIcon[activity.type] || Activity;

  return (
    <div className="group flex items-start gap-3">
      {/* User avatar */}
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
        {user?.avatar ?? "??"}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-snug text-card-foreground">
          <span className="font-medium">{user?.name ?? "Unknown"}</span>{" "}
          <span className="text-muted-foreground">{activity.action}</span>{" "}
          <span className="font-medium">{activity.target}</span>
        </p>
        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <TypeIcon className="h-3 w-3" />
          <span>{relativeTime(activity.timestamp)}</span>
        </div>
      </div>
    </div>
  );
}

function DeadlineRow({ event }: { event: (typeof calendarEvents)[number] }) {
  const project = event.projectId ? getProjectById(event.projectId) : null;
  const borderColor = eventTypeColor[event.type] || "#6366f1";

  return (
    <div
      className="flex items-center gap-4 rounded-lg border border-border/60 bg-background p-3.5 transition-colors hover:border-border"
      style={{ borderLeftWidth: "4px", borderLeftColor: borderColor }}
    >
      {/* Date block */}
      <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-muted">
        <span className="text-[10px] font-medium uppercase leading-none text-muted-foreground">
          {format(new Date(event.date), "MMM")}
        </span>
        <span className="text-base font-bold leading-tight text-card-foreground">
          {format(new Date(event.date), "dd")}
        </span>
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-card-foreground">
          {event.title}
        </p>
        <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
          {event.time && <span>{event.time}</span>}
          {event.time && project && <span>-</span>}
          {project && (
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-medium"
              style={{
                backgroundColor: project.color + "18",
                color: project.color,
              }}
            >
              {project.name}
            </span>
          )}
          {!project && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              General
            </span>
          )}
        </div>
      </div>

      {/* Type badge */}
      <span
        className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase"
        style={{
          backgroundColor: borderColor + "15",
          color: borderColor,
        }}
      >
        {event.type}
      </span>
    </div>
  );
}

function TodoRow({ todo }: { todo: (typeof todos)[number] }) {
  const project = todo.projectId ? getProjectById(todo.projectId) : null;
  const priority = priorityConfig[todo.priority];
  const isInProgress = todo.status === "in-progress";

  return (
    <div className="flex items-center gap-3 rounded-lg border border-border/60 bg-background p-3.5 transition-colors hover:border-border">
      {/* Status indicator */}
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
          isInProgress ? "bg-amber-100" : "bg-muted"
        )}
      >
        {isInProgress ? (
          <Zap className="h-4 w-4 text-amber-600" />
        ) : (
          <FileText className="h-4 w-4 text-muted-foreground" />
        )}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-card-foreground">
          {todo.title}
        </p>
        <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
          {project && (
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-medium"
              style={{
                backgroundColor: project.color + "18",
                color: project.color,
              }}
            >
              {project.name}
            </span>
          )}
          {todo.dueDate && (
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3 w-3" />
              {format(new Date(todo.dueDate), "MMM dd")}
            </span>
          )}
        </div>
      </div>

      {/* Priority badge */}
      <span
        className={cn(
          "shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold",
          priority.className
        )}
      >
        {priority.label}
      </span>

      {/* Status badge */}
      <span
        className={cn(
          "shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold",
          isInProgress
            ? "bg-amber-100 text-amber-700"
            : "bg-blue-100 text-blue-700"
        )}
      >
        {isInProgress ? "In Progress" : "Todo"}
      </span>
    </div>
  );
}
