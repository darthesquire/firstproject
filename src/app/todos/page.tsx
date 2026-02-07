"use client";

import { useState, useMemo } from "react";
import {
  Search,
  Plus,
  Calendar,
  Check,
  ChevronDown,
  AlertCircle,
  ArrowUpDown,
  X,
  Tag,
  Clock,
  ListTodo,
  CircleDot,
  CheckCircle2,
  Flame,
  ArrowUp,
  ArrowRight,
  ArrowDown,
  BarChart3,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { todos as initialTodos, projects, users } from "@/lib/store";
import { Todo, Priority, TodoStatus } from "@/lib/types";
import { format, isPast, isToday, parseISO } from "date-fns";

type SortOption = "date" | "priority" | "title";
type StatusFilter = "all" | TodoStatus;

const priorityOrder: Record<Priority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

const priorityConfig: Record<
  Priority,
  { label: string; bg: string; text: string; icon: React.ElementType }
> = {
  urgent: {
    label: "Urgent",
    bg: "bg-red-100 border-red-200",
    text: "text-red-700",
    icon: Flame,
  },
  high: {
    label: "High",
    bg: "bg-orange-100 border-orange-200",
    text: "text-orange-700",
    icon: ArrowUp,
  },
  medium: {
    label: "Medium",
    bg: "bg-yellow-100 border-yellow-200",
    text: "text-yellow-700",
    icon: ArrowRight,
  },
  low: {
    label: "Low",
    bg: "bg-green-100 border-green-200",
    text: "text-green-700",
    icon: ArrowDown,
  },
};

const statusConfig: Record<
  TodoStatus,
  { label: string; icon: React.ElementType; color: string }
> = {
  todo: { label: "Todo", icon: ListTodo, color: "text-muted-foreground" },
  "in-progress": { label: "In Progress", icon: CircleDot, color: "text-blue-500" },
  done: { label: "Done", icon: CheckCircle2, color: "text-green-500" },
};

export default function TodosPage() {
  const [todoList, setTodoList] = useState<Todo[]>(initialTodos);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "all">("all");
  const [projectFilter, setProjectFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortOption>("date");
  const [showAddForm, setShowAddForm] = useState(false);
  const [priorityDropdownOpen, setPriorityDropdownOpen] = useState(false);
  const [projectDropdownOpen, setProjectDropdownOpen] = useState(false);
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);

  // New todo form state
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newPriority, setNewPriority] = useState<Priority>("medium");
  const [newProjectId, setNewProjectId] = useState<string>("");
  const [newDueDate, setNewDueDate] = useState("");

  // Counts for status badges
  const statusCounts = useMemo(() => {
    return {
      all: todoList.length,
      todo: todoList.filter((t) => t.status === "todo").length,
      "in-progress": todoList.filter((t) => t.status === "in-progress").length,
      done: todoList.filter((t) => t.status === "done").length,
    };
  }, [todoList]);

  // Statistics
  const stats = useMemo(() => {
    const total = todoList.length;
    const completed = todoList.filter((t) => t.status === "done").length;
    const overdue = todoList.filter(
      (t) =>
        t.dueDate &&
        t.status !== "done" &&
        isPast(parseISO(t.dueDate)) &&
        !isToday(parseISO(t.dueDate))
    ).length;
    const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, overdue, completionPct };
  }, [todoList]);

  // Filtered and sorted todos
  const filteredTodos = useMemo(() => {
    let result = [...todoList];

    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      result = result.filter((t) => t.status === statusFilter);
    }

    // Priority filter
    if (priorityFilter !== "all") {
      result = result.filter((t) => t.priority === priorityFilter);
    }

    // Project filter
    if (projectFilter !== "all") {
      result = result.filter((t) => t.projectId === projectFilter);
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === "date") {
        const dateA = a.dueDate ? parseISO(a.dueDate).getTime() : Infinity;
        const dateB = b.dueDate ? parseISO(b.dueDate).getTime() : Infinity;
        return dateA - dateB;
      }
      if (sortBy === "priority") {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      return a.title.localeCompare(b.title);
    });

    return result;
  }, [todoList, searchQuery, statusFilter, priorityFilter, projectFilter, sortBy]);

  // Toggle todo status
  const toggleTodo = (id: string) => {
    setTodoList((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const newStatus: TodoStatus = t.status === "done" ? "todo" : "done";
        return {
          ...t,
          status: newStatus,
          completedAt:
            newStatus === "done" ? new Date().toISOString().split("T")[0] : null,
        };
      })
    );
  };

  // Add new todo
  const handleAddTodo = () => {
    if (!newTitle.trim()) return;
    const newTodo: Todo = {
      id: `t${Date.now()}`,
      title: newTitle.trim(),
      description: newDescription.trim(),
      status: "todo",
      priority: newPriority,
      dueDate: newDueDate || null,
      projectId: newProjectId || null,
      assigneeId: null,
      tags: [],
      createdAt: new Date().toISOString().split("T")[0],
      completedAt: null,
    };
    setTodoList((prev) => [newTodo, ...prev]);
    setNewTitle("");
    setNewDescription("");
    setNewPriority("medium");
    setNewProjectId("");
    setNewDueDate("");
    setShowAddForm(false);
  };

  const getProject = (projectId: string | null) =>
    projectId ? projects.find((p) => p.id === projectId) : null;

  const getUser = (userId: string | null) =>
    userId ? users.find((u) => u.id === userId) : null;

  const isDueDateOverdue = (dueDate: string | null, status: TodoStatus) => {
    if (!dueDate || status === "done") return false;
    return isPast(parseISO(dueDate)) && !isToday(parseISO(dueDate));
  };

  const isDueDateToday = (dueDate: string | null) => {
    if (!dueDate) return false;
    return isToday(parseISO(dueDate));
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Todo List</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage and track all your tasks across projects
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium shadow-sm transition-all duration-200",
            showAddForm
              ? "bg-muted text-muted-foreground hover:bg-muted/80"
              : "bg-primary text-primary-foreground hover:opacity-90 shadow-primary/25"
          )}
        >
          {showAddForm ? (
            <>
              <X className="h-4 w-4" />
              Cancel
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Add Task
            </>
          )}
        </button>
      </div>

      {/* Add Todo Form */}
      <div
        className={cn(
          "overflow-hidden transition-all duration-300 ease-in-out",
          showAddForm ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-card-foreground">
            Create New Task
          </h3>
          <div className="space-y-4">
            <div>
              <input
                type="text"
                placeholder="Task title..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddTodo();
                }}
                className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
            <div>
              <textarea
                placeholder="Description (optional)..."
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                rows={2}
                className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-[140px]">
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Priority
                </label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as Priority)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div className="flex-1 min-w-[140px]">
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Project
                </label>
                <select
                  value={newProjectId}
                  onChange={(e) => setNewProjectId(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">No Project</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1 min-w-[140px]">
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Due Date
                </label>
                <input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="flex items-end pt-4">
                <button
                  onClick={handleAddTodo}
                  disabled={!newTitle.trim()}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-foreground shadow-sm shadow-primary/25 transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                  Create
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Bar */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <ListTodo className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-card-foreground">
                {stats.total}
              </p>
              <p className="text-xs text-muted-foreground">Total Tasks</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
              <BarChart3 className="h-5 w-5 text-green-500" />
            </div>
            <div className="flex-1">
              <div className="flex items-baseline gap-2">
                <p className="text-2xl font-bold text-card-foreground">
                  {stats.completionPct}%
                </p>
                <span className="text-xs text-muted-foreground">
                  ({stats.completed}/{stats.total})
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-green-500 transition-all duration-500 ease-out"
                  style={{ width: `${stats.completionPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-lg",
                stats.overdue > 0 ? "bg-red-500/10" : "bg-muted"
              )}
            >
              <AlertCircle
                className={cn(
                  "h-5 w-5",
                  stats.overdue > 0
                    ? "text-red-500"
                    : "text-muted-foreground"
                )}
              />
            </div>
            <div>
              <p
                className={cn(
                  "text-2xl font-bold",
                  stats.overdue > 0
                    ? "text-red-500"
                    : "text-card-foreground"
                )}
              >
                {stats.overdue}
              </p>
              <p className="text-xs text-muted-foreground">Overdue</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="flex flex-col gap-4">
          {/* Search and Controls Row */}
          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-border bg-background py-2 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Priority Filter Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setPriorityDropdownOpen(!priorityDropdownOpen);
                  setProjectDropdownOpen(false);
                  setSortDropdownOpen(false);
                }}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-all",
                  priorityFilter !== "all"
                    ? "border-primary/30 bg-primary/5 text-primary"
                    : "border-border bg-background text-muted-foreground hover:text-foreground hover:border-foreground/20"
                )}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                {priorityFilter === "all"
                  ? "Priority"
                  : priorityConfig[priorityFilter].label}
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {priorityDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setPriorityDropdownOpen(false)}
                  />
                  <div className="absolute right-0 top-full z-20 mt-1 w-40 rounded-lg border border-border bg-card p-1 shadow-lg">
                    <button
                      onClick={() => {
                        setPriorityFilter("all");
                        setPriorityDropdownOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                        priorityFilter === "all"
                          ? "bg-primary/10 text-primary"
                          : "text-card-foreground hover:bg-muted"
                      )}
                    >
                      All Priorities
                    </button>
                    {(["urgent", "high", "medium", "low"] as Priority[]).map(
                      (p) => {
                        const config = priorityConfig[p];
                        return (
                          <button
                            key={p}
                            onClick={() => {
                              setPriorityFilter(p);
                              setPriorityDropdownOpen(false);
                            }}
                            className={cn(
                              "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                              priorityFilter === p
                                ? "bg-primary/10 text-primary"
                                : "text-card-foreground hover:bg-muted"
                            )}
                          >
                            <config.icon className="h-3.5 w-3.5" />
                            {config.label}
                          </button>
                        );
                      }
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Project Filter Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setProjectDropdownOpen(!projectDropdownOpen);
                  setPriorityDropdownOpen(false);
                  setSortDropdownOpen(false);
                }}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-all",
                  projectFilter !== "all"
                    ? "border-primary/30 bg-primary/5 text-primary"
                    : "border-border bg-background text-muted-foreground hover:text-foreground hover:border-foreground/20"
                )}
              >
                <Tag className="h-3.5 w-3.5" />
                {projectFilter === "all"
                  ? "Project"
                  : getProject(projectFilter)?.name ?? "Project"}
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {projectDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setProjectDropdownOpen(false)}
                  />
                  <div className="absolute right-0 top-full z-20 mt-1 w-52 rounded-lg border border-border bg-card p-1 shadow-lg">
                    <button
                      onClick={() => {
                        setProjectFilter("all");
                        setProjectDropdownOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                        projectFilter === "all"
                          ? "bg-primary/10 text-primary"
                          : "text-card-foreground hover:bg-muted"
                      )}
                    >
                      All Projects
                    </button>
                    {projects.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setProjectFilter(p.id);
                          setProjectDropdownOpen(false);
                        }}
                        className={cn(
                          "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                          projectFilter === p.id
                            ? "bg-primary/10 text-primary"
                            : "text-card-foreground hover:bg-muted"
                        )}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: p.color }}
                        />
                        <span className="truncate">{p.name}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setSortDropdownOpen(!sortDropdownOpen);
                  setPriorityDropdownOpen(false);
                  setProjectDropdownOpen(false);
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-muted-foreground transition-all hover:text-foreground hover:border-foreground/20"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                {sortBy === "date"
                  ? "Date"
                  : sortBy === "priority"
                    ? "Priority"
                    : "Title"}
              </button>
              {sortDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setSortDropdownOpen(false)}
                  />
                  <div className="absolute right-0 top-full z-20 mt-1 w-36 rounded-lg border border-border bg-card p-1 shadow-lg">
                    {(
                      [
                        { value: "date", label: "Due Date" },
                        { value: "priority", label: "Priority" },
                        { value: "title", label: "Title" },
                      ] as { value: SortOption; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => {
                          setSortBy(opt.value);
                          setSortDropdownOpen(false);
                        }}
                        className={cn(
                          "flex w-full items-center rounded-md px-3 py-2 text-sm transition-colors",
                          sortBy === opt.value
                            ? "bg-primary/10 text-primary"
                            : "text-card-foreground hover:bg-muted"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Status Filter Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setStatusFilter("all")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200",
                statusFilter === "all"
                  ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                  : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
              )}
            >
              All
              <span
                className={cn(
                  "ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs font-semibold",
                  statusFilter === "all"
                    ? "bg-white/20 text-primary-foreground"
                    : "bg-background text-muted-foreground"
                )}
              >
                {statusCounts.all}
              </span>
            </button>
            {(["todo", "in-progress", "done"] as TodoStatus[]).map((status) => {
              const config = statusConfig[status];
              const Icon = config.icon;
              return (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200",
                    statusFilter === status
                      ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                      : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {config.label}
                  <span
                    className={cn(
                      "ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs font-semibold",
                      statusFilter === status
                        ? "bg-white/20 text-primary-foreground"
                        : "bg-background text-muted-foreground"
                    )}
                  >
                    {statusCounts[status]}
                  </span>
                </button>
              );
            })}

            {/* Active filter indicators */}
            {(priorityFilter !== "all" ||
              projectFilter !== "all" ||
              searchQuery) && (
              <div className="ml-auto flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {filteredTodos.length} result{filteredTodos.length !== 1 ? "s" : ""}
                </span>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setPriorityFilter("all");
                    setProjectFilter("all");
                    setStatusFilter("all");
                  }}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                >
                  <X className="h-3 w-3" />
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Todo List */}
      <div className="space-y-2">
        {filteredTodos.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 py-16">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
              <ListTodo className="h-7 w-7 text-muted-foreground" />
            </div>
            <p className="mt-4 text-sm font-medium text-foreground">
              No tasks found
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {searchQuery || statusFilter !== "all" || priorityFilter !== "all" || projectFilter !== "all"
                ? "Try adjusting your filters to find what you're looking for"
                : "Create your first task to get started"}
            </p>
          </div>
        ) : (
          filteredTodos.map((todo) => {
            const project = getProject(todo.projectId);
            const assignee = getUser(todo.assigneeId);
            const overdue = isDueDateOverdue(todo.dueDate, todo.status);
            const dueToday = isDueDateToday(todo.dueDate);
            const isDone = todo.status === "done";
            const pConfig = priorityConfig[todo.priority];
            const PriorityIcon = pConfig.icon;

            return (
              <div
                key={todo.id}
                className={cn(
                  "group rounded-xl border bg-card p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:border-primary/20",
                  isDone && "opacity-60",
                  overdue && !isDone && "border-red-200 bg-red-50/30"
                )}
              >
                <div className="flex items-start gap-4">
                  {/* Custom Checkbox */}
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className={cn(
                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all duration-200",
                      isDone
                        ? "border-green-500 bg-green-500 text-white"
                        : "border-border hover:border-primary group-hover:border-primary/50"
                    )}
                  >
                    {isDone && <Check className="h-3 w-3" strokeWidth={3} />}
                  </button>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h3
                          className={cn(
                            "text-sm font-semibold leading-snug transition-colors",
                            isDone
                              ? "text-muted-foreground line-through"
                              : "text-card-foreground"
                          )}
                        >
                          {todo.title}
                        </h3>
                        {todo.description && (
                          <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                            {todo.description}
                          </p>
                        )}
                      </div>

                      {/* Assignee Avatar */}
                      {assignee && (
                        <div
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary ring-2 ring-card"
                          title={assignee.name}
                        >
                          {assignee.avatar}
                        </div>
                      )}
                    </div>

                    {/* Meta Row */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      {/* Priority Badge */}
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold",
                          pConfig.bg,
                          pConfig.text
                        )}
                      >
                        <PriorityIcon className="h-3 w-3" />
                        {pConfig.label}
                      </span>

                      {/* Status Badge */}
                      {!isDone && todo.status === "in-progress" && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-600">
                          <CircleDot className="h-3 w-3" />
                          In Progress
                        </span>
                      )}

                      {/* Due Date */}
                      {todo.dueDate && (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium",
                            overdue
                              ? "bg-red-100 text-red-600 border border-red-200"
                              : dueToday
                                ? "bg-amber-100 text-amber-700 border border-amber-200"
                                : "text-muted-foreground"
                          )}
                        >
                          <Calendar className="h-3 w-3" />
                          {overdue && (
                            <Clock className="h-3 w-3" />
                          )}
                          {format(parseISO(todo.dueDate), "MMM d, yyyy")}
                        </span>
                      )}

                      {/* Project Tag */}
                      {project && (
                        <span
                          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium text-white"
                          style={{ backgroundColor: project.color }}
                        >
                          {project.name}
                        </span>
                      )}

                      {/* Tags */}
                      {todo.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer count */}
      {filteredTodos.length > 0 && (
        <div className="pb-4 text-center text-xs text-muted-foreground">
          Showing {filteredTodos.length} of {todoList.length} tasks
        </div>
      )}
    </div>
  );
}
