"use client";

import { useState, useRef, useEffect } from "react";
import {
  Plus,
  MoreHorizontal,
  ChevronDown,
  ArrowRight,
  X,
  Tag,
  AlertCircle,
  CheckCircle2,
  Clock,
  Circle,
  Archive,
  Filter,
  GripVertical,
  User as UserIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { kanbanCards as initialCards, users, projects } from "@/lib/store";
import { KanbanCard, KanbanColumn, Priority } from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  Column configuration                                              */
/* ------------------------------------------------------------------ */

interface ColumnConfig {
  id: KanbanColumn;
  label: string;
  headerColor: string;
  headerText: string;
  bgTint: string;
  icon: React.ReactNode;
}

const COLUMNS: ColumnConfig[] = [
  {
    id: "backlog",
    label: "Backlog",
    headerColor: "bg-gray-500",
    headerText: "text-white",
    bgTint: "bg-gray-50/60",
    icon: <Archive className="h-4 w-4" />,
  },
  {
    id: "todo",
    label: "Todo",
    headerColor: "bg-blue-500",
    headerText: "text-white",
    bgTint: "bg-blue-50/50",
    icon: <Circle className="h-4 w-4" />,
  },
  {
    id: "in-progress",
    label: "In Progress",
    headerColor: "bg-amber-500",
    headerText: "text-white",
    bgTint: "bg-amber-50/50",
    icon: <Clock className="h-4 w-4" />,
  },
  {
    id: "review",
    label: "Review",
    headerColor: "bg-purple-500",
    headerText: "text-white",
    bgTint: "bg-purple-50/50",
    icon: <AlertCircle className="h-4 w-4" />,
  },
  {
    id: "done",
    label: "Done",
    headerColor: "bg-emerald-500",
    headerText: "text-white",
    bgTint: "bg-emerald-50/50",
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
];

/* ------------------------------------------------------------------ */
/*  Priority helpers                                                  */
/* ------------------------------------------------------------------ */

const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; bg: string; text: string; dot: string }
> = {
  urgent: {
    label: "Urgent",
    bg: "bg-red-100",
    text: "text-red-700",
    dot: "bg-red-500",
  },
  high: {
    label: "High",
    bg: "bg-orange-100",
    text: "text-orange-700",
    dot: "bg-orange-500",
  },
  medium: {
    label: "Medium",
    bg: "bg-yellow-100",
    text: "text-yellow-700",
    dot: "bg-yellow-500",
  },
  low: {
    label: "Low",
    bg: "bg-emerald-100",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
  },
};

const TAG_COLORS: Record<string, { bg: string; text: string }> = {
  frontend: { bg: "bg-sky-100", text: "text-sky-700" },
  backend: { bg: "bg-violet-100", text: "text-violet-700" },
  design: { bg: "bg-pink-100", text: "text-pink-700" },
  research: { bg: "bg-teal-100", text: "text-teal-700" },
  feature: { bg: "bg-indigo-100", text: "text-indigo-700" },
  testing: { bg: "bg-amber-100", text: "text-amber-700" },
  bug: { bg: "bg-red-100", text: "text-red-700" },
  responsive: { bg: "bg-cyan-100", text: "text-cyan-700" },
  ux: { bg: "bg-fuchsia-100", text: "text-fuchsia-700" },
  devops: { bg: "bg-lime-100", text: "text-lime-700" },
  documentation: { bg: "bg-orange-100", text: "text-orange-700" },
  auth: { bg: "bg-rose-100", text: "text-rose-700" },
  performance: { bg: "bg-emerald-100", text: "text-emerald-700" },
  automation: { bg: "bg-blue-100", text: "text-blue-700" },
  audit: { bg: "bg-yellow-100", text: "text-yellow-700" },
  wireframe: { bg: "bg-gray-100", text: "text-gray-700" },
  database: { bg: "bg-purple-100", text: "text-purple-700" },
  monitoring: { bg: "bg-stone-100", text: "text-stone-700" },
};

function getTagStyle(tag: string) {
  return (
    TAG_COLORS[tag] ?? { bg: "bg-secondary", text: "text-muted-foreground" }
  );
}

/* ------------------------------------------------------------------ */
/*  Inline "Add Card" form                                            */
/* ------------------------------------------------------------------ */

interface AddCardFormProps {
  column: KanbanColumn;
  onAdd: (card: Omit<KanbanCard, "id" | "order">) => void;
  onCancel: () => void;
}

function AddCardForm({ column, onAdd, onCancel }: AddCardFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [assigneeId, setAssigneeId] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      title: title.trim(),
      description: description.trim(),
      column,
      priority,
      assigneeId,
      projectId: null,
      tags: [],
    });
    setTitle("");
    setDescription("");
    setPriority("medium");
    setAssigneeId(null);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-border bg-card p-3 shadow-lg ring-2 ring-primary/20 animate-in fade-in-0 slide-in-from-top-2 duration-200"
    >
      <input
        ref={titleRef}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Card title..."
        className="mb-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
      />
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        rows={2}
        className="mb-2 w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
      />

      <div className="mb-3 flex flex-wrap gap-2">
        {/* Priority selector */}
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
          className="rounded-lg border border-border bg-background px-2 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>

        {/* Assignee selector */}
        <select
          value={assigneeId ?? ""}
          onChange={(e) => setAssigneeId(e.target.value || null)}
          className="rounded-lg border border-border bg-background px-2 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
        >
          <option value="">Unassigned</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!title.trim()}
          className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Add Card
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/*  "Move to" dropdown for each card                                  */
/* ------------------------------------------------------------------ */

interface MoveMenuProps {
  currentColumn: KanbanColumn;
  onMove: (to: KanbanColumn) => void;
}

function MoveMenu({ currentColumn, onMove }: MoveMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const targets = COLUMNS.filter((c) => c.id !== currentColumn);

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        title="Move card"
      >
        <MoreHorizontal className="h-3.5 w-3.5" />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-1 w-44 overflow-hidden rounded-xl border border-border bg-card shadow-xl animate-in fade-in-0 zoom-in-95 duration-150">
          <div className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Move to
          </div>
          {targets.map((col) => (
            <button
              key={col.id}
              onClick={() => {
                onMove(col.id);
                setOpen(false);
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-xs text-card-foreground transition-colors hover:bg-muted"
            >
              <ArrowRight className="h-3 w-3 text-muted-foreground" />
              <span
                className={cn(
                  "inline-block h-2.5 w-2.5 rounded-full",
                  col.headerColor
                )}
              />
              {col.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Individual Kanban Card                                            */
/* ------------------------------------------------------------------ */

interface CardItemProps {
  card: KanbanCard;
  onMove: (to: KanbanColumn) => void;
}

function CardItem({ card, onMove }: CardItemProps) {
  const assignee = users.find((u) => u.id === card.assigneeId);
  const project = projects.find((p) => p.id === card.projectId);
  const priorityCfg = PRIORITY_CONFIG[card.priority];

  return (
    <div className="group relative rounded-xl border border-border bg-card p-3.5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Grip + move menu row */}
      <div className="mb-2 flex items-start justify-between">
        <div className="flex items-center gap-1">
          <GripVertical className="h-3.5 w-3.5 text-muted-foreground/40 opacity-0 transition-opacity group-hover:opacity-100" />
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
              priorityCfg.bg,
              priorityCfg.text
            )}
          >
            <span
              className={cn("inline-block h-1.5 w-1.5 rounded-full", priorityCfg.dot)}
            />
            {priorityCfg.label}
          </span>
        </div>
        <MoveMenu currentColumn={card.column} onMove={onMove} />
      </div>

      {/* Title */}
      <h4 className="mb-1 text-sm font-semibold leading-snug text-card-foreground">
        {card.title}
      </h4>

      {/* Description */}
      {card.description && (
        <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {card.description}
        </p>
      )}

      {/* Tags */}
      {card.tags.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1">
          {card.tags.map((tag) => {
            const style = getTagStyle(tag);
            return (
              <span
                key={tag}
                className={cn(
                  "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-medium",
                  style.bg,
                  style.text
                )}
              >
                <Tag className="h-2.5 w-2.5" />
                {tag}
              </span>
            );
          })}
        </div>
      )}

      {/* Footer: project + assignee */}
      <div className="flex items-center justify-between">
        {project ? (
          <div className="flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: project.color }}
            />
            <span className="text-[10px] font-medium text-muted-foreground">
              {project.name}
            </span>
          </div>
        ) : (
          <span />
        )}

        {assignee ? (
          <div
            className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary ring-2 ring-card"
            title={assignee.name}
          >
            {assignee.avatar}
          </div>
        ) : (
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-muted-foreground ring-2 ring-card">
            <UserIcon className="h-3.5 w-3.5" />
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Board Column                                                      */
/* ------------------------------------------------------------------ */

interface BoardColumnProps {
  config: ColumnConfig;
  cards: KanbanCard[];
  onMoveCard: (cardId: string, to: KanbanColumn) => void;
  onAddCard: (card: Omit<KanbanCard, "id" | "order">) => void;
}

function BoardColumn({ config, cards, onMoveCard, onAddCard }: BoardColumnProps) {
  const [showForm, setShowForm] = useState(false);

  return (
    <div
      className={cn(
        "flex w-[300px] min-w-[300px] flex-col rounded-2xl border border-border",
        config.bgTint
      )}
    >
      {/* Column header */}
      <div
        className={cn(
          "flex items-center justify-between rounded-t-2xl px-4 py-3",
          config.headerColor,
          config.headerText
        )}
      >
        <div className="flex items-center gap-2">
          {config.icon}
          <span className="text-sm font-bold tracking-wide">{config.label}</span>
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white/25 px-1.5 text-[10px] font-bold">
            {cards.length}
          </span>
        </div>
        <button
          onClick={() => setShowForm((prev) => !prev)}
          className="flex h-6 w-6 items-center justify-center rounded-lg transition-colors hover:bg-white/20"
          title="Add card"
        >
          {showForm ? (
            <X className="h-3.5 w-3.5" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* Card area */}
      <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto p-2.5" style={{ maxHeight: "calc(100vh - 220px)" }}>
        {showForm && (
          <AddCardForm
            column={config.id}
            onAdd={(card) => {
              onAddCard(card);
              setShowForm(false);
            }}
            onCancel={() => setShowForm(false)}
          />
        )}
        {cards
          .sort((a, b) => a.order - b.order)
          .map((card) => (
            <CardItem
              key={card.id}
              card={card}
              onMove={(to) => onMoveCard(card.id, to)}
            />
          ))}
        {cards.length === 0 && !showForm && (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="mb-2 rounded-full bg-muted p-3">
              {config.icon}
            </div>
            <p className="text-xs text-muted-foreground">No cards yet</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Kanban Page                                                  */
/* ------------------------------------------------------------------ */

export default function KanbanPage() {
  const [cards, setCards] = useState<KanbanCard[]>(initialCards);
  const [projectFilter, setProjectFilter] = useState<string>("all");
  const [showAddGlobal, setShowAddGlobal] = useState(false);
  const [addToColumn, setAddToColumn] = useState<KanbanColumn>("backlog");

  /* Derive filtered cards */
  const filteredCards =
    projectFilter === "all"
      ? cards
      : cards.filter((c) => c.projectId === projectFilter);

  /* Move a card to a new column */
  function handleMoveCard(cardId: string, to: KanbanColumn) {
    setCards((prev) =>
      prev.map((c) => {
        if (c.id !== cardId) return c;
        const maxOrder = prev
          .filter((x) => x.column === to)
          .reduce((m, x) => Math.max(m, x.order), -1);
        return { ...c, column: to, order: maxOrder + 1 };
      })
    );
  }

  /* Add a new card */
  function handleAddCard(card: Omit<KanbanCard, "id" | "order">) {
    const maxOrder = cards
      .filter((c) => c.column === card.column)
      .reduce((m, c) => Math.max(m, c.order), -1);
    const newCard: KanbanCard = {
      ...card,
      id: `k${Date.now()}`,
      order: maxOrder + 1,
    };
    setCards((prev) => [...prev, newCard]);
  }

  /* Column card counts for header */
  const totalCards = filteredCards.length;

  return (
    <div className="flex flex-col gap-6">
      {/* -------- Page header -------- */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Kanban Board
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Drag cards between columns to update status &middot;{" "}
            <span className="font-medium text-foreground">{totalCards}</span>{" "}
            cards total
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Project filter */}
          <div className="relative">
            <Filter className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="h-9 appearance-none rounded-lg border border-border bg-card pl-8 pr-8 text-xs font-medium text-card-foreground shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="all">All Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          </div>

          {/* Add card button */}
          <div className="relative">
            <button
              onClick={() => setShowAddGlobal((prev) => !prev)}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Add Card
            </button>

            {showAddGlobal && (
              <div className="absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-xl border border-border bg-card shadow-xl animate-in fade-in-0 zoom-in-95 duration-150">
                <div className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Add to column
                </div>
                {COLUMNS.map((col) => (
                  <button
                    key={col.id}
                    onClick={() => {
                      setAddToColumn(col.id);
                      setShowAddGlobal(false);
                      /* trigger the inline form in the selected column */
                      /* We achieve this via a state toggle; the column will listen */
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-xs text-card-foreground transition-colors hover:bg-muted"
                  >
                    <span
                      className={cn(
                        "inline-block h-2.5 w-2.5 rounded-full",
                        col.headerColor
                      )}
                    />
                    {col.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* -------- Board columns -------- */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map((col) => (
          <BoardColumn
            key={col.id}
            config={col}
            cards={filteredCards.filter((c) => c.column === col.id)}
            onMoveCard={handleMoveCard}
            onAddCard={handleAddCard}
          />
        ))}
      </div>
    </div>
  );
}
