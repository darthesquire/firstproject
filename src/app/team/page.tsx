"use client";

import { useState } from "react";
import { users, projects, todos, kanbanCards } from "@/lib/store";
import { User } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  Users as UsersIcon,
  Building2,
  ListChecks,
  FolderOpen,
  Mail,
  CheckCircle2,
  ClipboardList,
  Briefcase,
  UserCircle,
  Activity,
  Flame,
  Filter,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getProjectById(id: string) {
  return projects.find((p) => p.id === id);
}

const gradientMap: Record<string, string> = {
  u1: "from-indigo-500 to-purple-500",
  u2: "from-pink-500 to-rose-500",
  u3: "from-cyan-500 to-blue-500",
  u4: "from-amber-500 to-orange-500",
  u5: "from-emerald-500 to-teal-500",
  u6: "from-violet-500 to-fuchsia-500",
};

const gradientRingMap: Record<string, string> = {
  u1: "ring-indigo-200",
  u2: "ring-pink-200",
  u3: "ring-cyan-200",
  u4: "ring-amber-200",
  u5: "ring-emerald-200",
  u6: "ring-violet-200",
};

const departments = ["All", "Engineering", "Design", "Product"];

function getUserAssignedTodos(userId: string) {
  return todos.filter((t) => t.assigneeId === userId);
}

function getUserAssignedKanban(userId: string) {
  return kanbanCards.filter((k) => k.assigneeId === userId);
}

function getUserProjects(userId: string) {
  return projects.filter((p) => p.memberIds.includes(userId));
}

function getUserActiveTasks(userId: string) {
  const todoActive = todos.filter(
    (t) => t.assigneeId === userId && (t.status === "todo" || t.status === "in-progress")
  );
  const kanbanActive = kanbanCards.filter(
    (k) =>
      k.assigneeId === userId &&
      (k.column === "todo" || k.column === "in-progress" || k.column === "backlog" || k.column === "review")
  );
  return todoActive.length + kanbanActive.length;
}

function getUserCompletedTasks(userId: string) {
  const todoDone = todos.filter((t) => t.assigneeId === userId && t.status === "done");
  const kanbanDone = kanbanCards.filter((k) => k.assigneeId === userId && k.column === "done");
  return todoDone.length + kanbanDone.length;
}

function getUserInProgressTasks(userId: string) {
  return todos.filter((t) => t.assigneeId === userId && t.status === "in-progress");
}

function getWorkloadLevel(activeTasks: number): { label: string; color: string; bgColor: string; barColor: string } {
  if (activeTasks <= 2) return { label: "Light", color: "text-emerald-600", bgColor: "bg-emerald-100", barColor: "bg-emerald-500" };
  if (activeTasks <= 4) return { label: "Moderate", color: "text-amber-600", bgColor: "bg-amber-100", barColor: "bg-amber-500" };
  return { label: "Heavy", color: "text-red-600", bgColor: "bg-red-100", barColor: "bg-red-500" };
}

// ---------------------------------------------------------------------------
// Derived data
// ---------------------------------------------------------------------------

const allDepartments = [...new Set(users.map((u) => u.department))];
const totalActiveTasks = todos.filter((t) => t.status !== "done").length;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function TeamPage() {
  const [selectedDepartment, setSelectedDepartment] = useState("All");

  const filteredUsers =
    selectedDepartment === "All"
      ? users
      : users.filter((u) => u.department === selectedDepartment);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* ----------------------------------------------------------------- */}
        {/* Page Header                                                       */}
        {/* ----------------------------------------------------------------- */}
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            Team Members
          </h1>
          <p className="mt-1 text-muted-foreground">
            Manage your team, track workloads, and see who is working on what.
          </p>
        </div>

        {/* ----------------------------------------------------------------- */}
        {/* Team Stats                                                        */}
        {/* ----------------------------------------------------------------- */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Team Members",
              value: users.length,
              icon: UsersIcon,
              gradient: "from-indigo-500 to-purple-500",
              lightBg: "bg-indigo-50",
              lightText: "text-indigo-600",
            },
            {
              label: "Departments",
              value: allDepartments.length,
              icon: Building2,
              gradient: "from-pink-500 to-rose-500",
              lightBg: "bg-pink-50",
              lightText: "text-pink-600",
            },
            {
              label: "Active Tasks",
              value: totalActiveTasks,
              icon: ListChecks,
              gradient: "from-amber-500 to-orange-500",
              lightBg: "bg-amber-50",
              lightText: "text-amber-600",
            },
            {
              label: "Projects",
              value: projects.length,
              icon: FolderOpen,
              gradient: "from-emerald-500 to-teal-500",
              lightBg: "bg-emerald-50",
              lightText: "text-emerald-600",
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-card border border-border rounded-xl p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow"
              >
                <div
                  className={cn(
                    "flex-shrink-0 w-12 h-12 rounded-lg bg-gradient-to-br flex items-center justify-center",
                    stat.gradient
                  )}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-card-foreground">
                    {stat.value}
                  </p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* ----------------------------------------------------------------- */}
        {/* Department Filter                                                 */}
        {/* ----------------------------------------------------------------- */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-muted-foreground mr-1">
            <Filter className="w-4 h-4" />
            <span className="text-sm font-medium">Department:</span>
          </div>
          {departments.map((dept) => (
            <button
              key={dept}
              onClick={() => setSelectedDepartment(dept)}
              className={cn(
                "px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border",
                selectedDepartment === dept
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
              )}
            >
              {dept}
              {dept !== "All" && (
                <span className="ml-1.5 opacity-70">
                  ({users.filter((u) => u.department === dept).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ----------------------------------------------------------------- */}
        {/* Team Member Cards                                                 */}
        {/* ----------------------------------------------------------------- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((user) => {
            const userProjects = getUserProjects(user.id);
            const activeTasks = getUserActiveTasks(user.id);
            const completedTasks = getUserCompletedTasks(user.id);
            const gradient = gradientMap[user.id] || "from-gray-400 to-gray-500";
            const ring = gradientRingMap[user.id] || "ring-gray-200";

            return (
              <div
                key={user.id}
                className="bg-card border border-border rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden group"
              >
                {/* Top gradient accent bar */}
                <div
                  className={cn(
                    "h-1.5 w-full bg-gradient-to-r",
                    gradient
                  )}
                />

                <div className="p-6 space-y-5">
                  {/* Avatar + Identity */}
                  <div className="flex items-center gap-4">
                    <div
                      className={cn(
                        "w-16 h-16 rounded-full bg-gradient-to-br flex items-center justify-center text-xl font-bold text-white ring-4 ring-offset-2 ring-offset-card shadow-md group-hover:scale-105 transition-transform duration-300",
                        gradient,
                        ring
                      )}
                    >
                      {user.avatar}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-bold text-card-foreground truncate">
                        {user.name}
                      </h3>
                      <p className="text-sm text-muted-foreground truncate">
                        {user.role}
                      </p>
                      <span className="mt-1 inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-foreground">
                        {user.department}
                      </span>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </div>

                  {/* Stats Row */}
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      {
                        label: "Active",
                        value: activeTasks,
                        icon: ClipboardList,
                        color: "text-blue-600",
                        bg: "bg-blue-50",
                      },
                      {
                        label: "Projects",
                        value: userProjects.length,
                        icon: Briefcase,
                        color: "text-purple-600",
                        bg: "bg-purple-50",
                      },
                      {
                        label: "Done",
                        value: completedTasks,
                        icon: CheckCircle2,
                        color: "text-emerald-600",
                        bg: "bg-emerald-50",
                      },
                    ].map((s) => {
                      const SIcon = s.icon;
                      return (
                        <div
                          key={s.label}
                          className={cn(
                            "rounded-lg p-2.5 text-center",
                            s.bg
                          )}
                        >
                          <SIcon
                            className={cn("w-4 h-4 mx-auto mb-1", s.color)}
                          />
                          <p
                            className={cn(
                              "text-lg font-bold leading-none",
                              s.color
                            )}
                          >
                            {s.value}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {s.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Project Tags */}
                  {userProjects.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {userProjects.map((project) => (
                        <span
                          key={project.id}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium"
                          style={{
                            backgroundColor: project.color + "18",
                            color: project.color,
                          }}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                            style={{ backgroundColor: project.color }}
                          />
                          {project.name}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* View Profile Button */}
                  <button
                    className={cn(
                      "w-full py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 border",
                      "border-border text-muted-foreground hover:text-primary-foreground hover:border-transparent",
                      "bg-transparent hover:bg-gradient-to-r",
                      gradient.replace("from-", "hover:from-").replace("to-", "hover:to-") ? `hover:bg-gradient-to-r` : "",
                    )}
                    style={{
                      // Use CSS custom properties for the hover gradient as a fallback
                    }}
                    onMouseEnter={(e) => {
                      const el = e.currentTarget;
                      el.style.color = "white";
                      el.style.borderColor = "transparent";
                      const colors: Record<string, string> = {
                        u1: "linear-gradient(to right, #6366f1, #a855f7)",
                        u2: "linear-gradient(to right, #ec4899, #f43f5e)",
                        u3: "linear-gradient(to right, #06b6d4, #3b82f6)",
                        u4: "linear-gradient(to right, #f59e0b, #f97316)",
                        u5: "linear-gradient(to right, #10b981, #14b8a6)",
                        u6: "linear-gradient(to right, #8b5cf6, #d946ef)",
                      };
                      el.style.backgroundImage = colors[user.id] || "linear-gradient(to right, #6b7280, #9ca3af)";
                    }}
                    onMouseLeave={(e) => {
                      const el = e.currentTarget;
                      el.style.color = "";
                      el.style.borderColor = "";
                      el.style.backgroundImage = "";
                    }}
                  >
                    <span className="flex items-center justify-center gap-2">
                      <UserCircle className="w-4 h-4" />
                      View Profile
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* ----------------------------------------------------------------- */}
        {/* Team Activity                                                     */}
        {/* ----------------------------------------------------------------- */}
        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-border flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-card-foreground">
                Team Activity
              </h2>
              <p className="text-sm text-muted-foreground">
                Current in-progress work across the team
              </p>
            </div>
          </div>

          <div className="divide-y divide-border">
            {users.map((user) => {
              const inProgressTasks = getUserInProgressTasks(user.id);
              const gradient = gradientMap[user.id] || "from-gray-400 to-gray-500";

              if (inProgressTasks.length === 0) return null;

              return inProgressTasks.map((task) => {
                const project = task.projectId
                  ? getProjectById(task.projectId)
                  : null;

                return (
                  <div
                    key={task.id}
                    className="px-6 py-4 flex items-center gap-4 hover:bg-muted/50 transition-colors"
                  >
                    {/* Avatar */}
                    <div
                      className={cn(
                        "w-10 h-10 rounded-full bg-gradient-to-br flex items-center justify-center text-sm font-bold text-white flex-shrink-0",
                        gradient
                      )}
                    >
                      {user.avatar}
                    </div>

                    {/* Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-card-foreground truncate">
                          {user.name}
                        </p>
                        <span className="text-xs text-muted-foreground hidden sm:inline">
                          is working on
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground truncate">
                        {task.title}
                      </p>
                    </div>

                    {/* Project Badge */}
                    {project && (
                      <span
                        className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium flex-shrink-0"
                        style={{
                          backgroundColor: project.color + "18",
                          color: project.color,
                        }}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: project.color }}
                        />
                        {project.name}
                      </span>
                    )}

                    {/* Status */}
                    <span className="flex-shrink-0 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                      In Progress
                    </span>
                  </div>
                );
              });
            })}

            {/* If nobody has in-progress tasks */}
            {users.every((u) => getUserInProgressTasks(u.id).length === 0) && (
              <div className="px-6 py-10 text-center text-muted-foreground">
                <Activity className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No in-progress tasks at the moment.</p>
              </div>
            )}
          </div>
        </div>

        {/* ----------------------------------------------------------------- */}
        {/* Workload Overview                                                 */}
        {/* ----------------------------------------------------------------- */}
        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-border flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
              <Flame className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-card-foreground">
                Workload Overview
              </h2>
              <p className="text-sm text-muted-foreground">
                Task distribution across team members
              </p>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {users.map((user) => {
              const activeTasks = getUserActiveTasks(user.id);
              const completedTasks = getUserCompletedTasks(user.id);
              const totalTasks = activeTasks + completedTasks;
              const workload = getWorkloadLevel(activeTasks);
              const gradient = gradientMap[user.id] || "from-gray-400 to-gray-500";

              // Max tasks for bar scaling (use 8 as a reasonable max)
              const maxTasks = 8;
              const barWidth = Math.min((activeTasks / maxTasks) * 100, 100);

              return (
                <div
                  key={user.id}
                  className="flex items-center gap-4 group"
                >
                  {/* Avatar */}
                  <div
                    className={cn(
                      "w-9 h-9 rounded-full bg-gradient-to-br flex items-center justify-center text-xs font-bold text-white flex-shrink-0",
                      gradient
                    )}
                  >
                    {user.avatar}
                  </div>

                  {/* Name & Role */}
                  <div className="w-36 flex-shrink-0 min-w-0">
                    <p className="text-sm font-semibold text-card-foreground truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user.role}
                    </p>
                  </div>

                  {/* Bar */}
                  <div className="flex-1 min-w-0">
                    <div className="h-3 bg-muted rounded-full overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500 ease-out",
                          workload.barColor
                        )}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>

                  {/* Count */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-sm font-bold text-card-foreground w-6 text-right">
                      {activeTasks}
                    </span>
                    <span className="text-xs text-muted-foreground">tasks</span>
                  </div>

                  {/* Workload Badge */}
                  <span
                    className={cn(
                      "px-2.5 py-1 rounded-full text-xs font-medium flex-shrink-0 w-20 text-center",
                      workload.bgColor,
                      workload.color
                    )}
                  >
                    {workload.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="px-6 py-3 border-t border-border bg-muted/30 flex items-center gap-6 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              Light (0-2)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              Moderate (3-4)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
              Heavy (5+)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
