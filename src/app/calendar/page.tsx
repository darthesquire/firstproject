"use client";

import { useState, useMemo } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addMonths,
  subMonths,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  addDays,
  parseISO,
} from "date-fns";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Clock,
  Target,
  Flag,
  Bell,
  Video,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { calendarEvents, projects } from "@/lib/store";
import { CalendarEvent } from "@/lib/types";

const typeConfig: Record<
  CalendarEvent["type"],
  { icon: typeof Clock; label: string; className: string }
> = {
  meeting: {
    icon: Video,
    label: "Meeting",
    className: "bg-blue-100 text-blue-700",
  },
  deadline: {
    icon: Flag,
    label: "Deadline",
    className: "bg-red-100 text-red-700",
  },
  milestone: {
    icon: Target,
    label: "Milestone",
    className: "bg-emerald-100 text-emerald-700",
  },
  reminder: {
    icon: Bell,
    label: "Reminder",
    className: "bg-amber-100 text-amber-700",
  },
};

function getProjectName(projectId: string | null): string | null {
  if (!projectId) return null;
  const project = projects.find((p) => p.id === projectId);
  return project?.name ?? null;
}

function getEventsForDate(date: Date): CalendarEvent[] {
  return calendarEvents.filter((event) => {
    const eventDate = parseISO(event.date);
    if (isSameDay(eventDate, date)) return true;
    if (event.endDate) {
      const endDate = parseISO(event.endDate);
      return date >= eventDate && date <= endDate;
    }
    return false;
  });
}

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<"month" | "week">("month");

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const calendarDays = useMemo(
    () => eachDayOfInterval({ start: calendarStart, end: calendarEnd }),
    [calendarStart.getTime(), calendarEnd.getTime()]
  );

  const weekStart = startOfWeek(selectedDate);
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart.getTime()]
  );

  const selectedDateEvents = useMemo(
    () => getEventsForDate(selectedDate),
    [selectedDate]
  );

  const upcomingEvents = useMemo(() => {
    const today = new Date();
    return calendarEvents
      .filter((event) => parseISO(event.date) >= today)
      .sort(
        (a, b) => parseISO(a.date).getTime() - parseISO(b.date).getTime()
      )
      .slice(0, 5);
  }, []);

  function goToPreviousMonth() {
    setCurrentMonth((prev) => subMonths(prev, 1));
  }

  function goToNextMonth() {
    setCurrentMonth((prev) => addMonths(prev, 1));
  }

  function goToToday() {
    const today = new Date();
    setCurrentMonth(today);
    setSelectedDate(today);
  }

  const dayHeaders = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      {/* Calendar Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <button
              onClick={goToPreviousMonth}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-sm transition-all hover:bg-muted hover:text-foreground hover:shadow-md active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={goToNextMonth}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-sm transition-all hover:bg-muted hover:text-foreground hover:shadow-md active:scale-95"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            {format(currentMonth, "MMMM yyyy")}
          </h1>
          <button
            onClick={goToToday}
            className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-medium text-muted-foreground shadow-sm transition-all hover:bg-muted hover:text-foreground hover:shadow-md active:scale-95"
          >
            Today
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1 shadow-sm">
          <button
            onClick={() => setViewMode("month")}
            className={cn(
              "rounded-md px-4 py-1.5 text-sm font-medium transition-all",
              viewMode === "month"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <span className="flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5" />
              Month
            </span>
          </button>
          <button
            onClick={() => setViewMode("week")}
            className={cn(
              "rounded-md px-4 py-1.5 text-sm font-medium transition-all",
              viewMode === "week"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" />
              Week
            </span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Calendar Grid */}
        <div className="flex-1">
          {viewMode === "month" ? (
            <MonthView
              calendarDays={calendarDays}
              currentMonth={currentMonth}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              dayHeaders={dayHeaders}
            />
          ) : (
            <WeekView
              weekDays={weekDays}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              dayHeaders={dayHeaders}
            />
          )}
        </div>

        {/* Selected Day Details Panel */}
        <div className="w-full shrink-0 lg:w-80">
          <SelectedDayPanel
            selectedDate={selectedDate}
            events={selectedDateEvents}
          />
        </div>
      </div>

      {/* Upcoming Events */}
      <UpcomingEventsList events={upcomingEvents} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Month View                                                                 */
/* -------------------------------------------------------------------------- */

function MonthView({
  calendarDays,
  currentMonth,
  selectedDate,
  onSelectDate,
  dayHeaders,
}: {
  calendarDays: Date[];
  currentMonth: Date;
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  dayHeaders: string[];
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      {/* Day headers */}
      <div className="grid grid-cols-7 border-b border-border bg-muted/50">
        {dayHeaders.map((day) => (
          <div
            key={day}
            className="px-2 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7">
        {calendarDays.map((day, index) => {
          const dayEvents = getEventsForDate(day);
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isSelected = isSameDay(day, selectedDate);
          const isTodayDate = isToday(day);

          return (
            <button
              key={day.toISOString()}
              onClick={() => onSelectDate(day)}
              className={cn(
                "group relative flex min-h-[100px] flex-col items-start border-b border-r border-border p-2 text-left transition-colors hover:bg-accent/40",
                index % 7 === 6 && "border-r-0",
                index >= calendarDays.length - 7 && "border-b-0",
                !isCurrentMonth && "bg-muted/30",
                isSelected && "bg-accent/60 ring-1 ring-inset ring-primary/30"
              )}
            >
              {/* Day number */}
              <span
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium transition-colors",
                  !isCurrentMonth && "text-muted-foreground/50",
                  isCurrentMonth && "text-foreground",
                  isTodayDate &&
                    "bg-primary font-bold text-primary-foreground shadow-sm",
                  isSelected &&
                    !isTodayDate &&
                    "bg-primary/15 font-semibold text-primary",
                  !isTodayDate &&
                    !isSelected &&
                    "group-hover:bg-muted"
                )}
              >
                {format(day, "d")}
              </span>

              {/* Event dots / pills */}
              <div className="mt-1 flex w-full flex-col gap-0.5">
                {dayEvents.slice(0, 3).map((event) => (
                  <div
                    key={event.id}
                    className="flex items-center gap-1 truncate rounded px-1 py-0.5 text-[10px] font-medium leading-tight transition-opacity"
                    style={{
                      backgroundColor: `${event.color}18`,
                      color: event.color,
                    }}
                  >
                    <span
                      className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: event.color }}
                    />
                    <span className="truncate">{event.title}</span>
                  </div>
                ))}
                {dayEvents.length > 3 && (
                  <span className="px-1 text-[10px] font-medium text-muted-foreground">
                    +{dayEvents.length - 3} more
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Week View                                                                  */
/* -------------------------------------------------------------------------- */

function WeekView({
  weekDays,
  selectedDate,
  onSelectDate,
  dayHeaders,
}: {
  weekDays: Date[];
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  dayHeaders: string[];
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      {/* Day headers */}
      <div className="grid grid-cols-7 border-b border-border bg-muted/50">
        {weekDays.map((day, i) => {
          const isTodayDate = isToday(day);
          const isSelected = isSameDay(day, selectedDate);
          return (
            <button
              key={day.toISOString()}
              onClick={() => onSelectDate(day)}
              className={cn(
                "flex flex-col items-center gap-1 px-2 py-3 transition-colors hover:bg-accent/40",
                isSelected && "bg-accent/60"
              )}
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {dayHeaders[i]}
              </span>
              <span
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold",
                  isTodayDate &&
                    "bg-primary text-primary-foreground shadow-sm",
                  isSelected &&
                    !isTodayDate &&
                    "bg-primary/15 text-primary",
                  !isTodayDate && !isSelected && "text-foreground"
                )}
              >
                {format(day, "d")}
              </span>
            </button>
          );
        })}
      </div>

      {/* Week day columns with detailed event cards */}
      <div className="grid grid-cols-7 divide-x divide-border">
        {weekDays.map((day) => {
          const dayEvents = getEventsForDate(day);
          const isSelected = isSameDay(day, selectedDate);

          return (
            <div
              key={day.toISOString()}
              className={cn(
                "min-h-[320px] p-2 transition-colors",
                isSelected && "bg-accent/30"
              )}
            >
              {dayEvents.length === 0 ? (
                <p className="mt-8 text-center text-xs text-muted-foreground/60">
                  No events
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {dayEvents.map((event) => {
                    const config = typeConfig[event.type];
                    const TypeIcon = config.icon;
                    return (
                      <div
                        key={event.id}
                        className="rounded-lg border border-border bg-card p-2 shadow-sm transition-all hover:shadow-md"
                        style={{
                          borderLeftWidth: "3px",
                          borderLeftColor: event.color,
                        }}
                      >
                        <div className="mb-1 flex items-center gap-1">
                          <TypeIcon
                            className="h-3 w-3 shrink-0"
                            style={{ color: event.color }}
                          />
                          <span className="truncate text-xs font-semibold text-foreground">
                            {event.title}
                          </span>
                        </div>
                        {event.time && (
                          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                            <Clock className="h-2.5 w-2.5" />
                            {event.time}
                          </div>
                        )}
                        <span
                          className={cn(
                            "mt-1 inline-block rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide",
                            config.className
                          )}
                        >
                          {config.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Selected Day Details Panel                                                 */
/* -------------------------------------------------------------------------- */

function SelectedDayPanel({
  selectedDate,
  events,
}: {
  selectedDate: Date;
  events: CalendarEvent[];
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      {/* Panel Header */}
      <div className="border-b border-border bg-muted/40 px-5 py-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Selected Day
        </p>
        <p className="mt-0.5 text-lg font-bold text-foreground">
          {format(selectedDate, "EEEE, MMMM d")}
        </p>
        {isToday(selectedDate) && (
          <span className="mt-1 inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
            Today
          </span>
        )}
      </div>

      {/* Events */}
      <div className="p-4">
        {events.length === 0 ? (
          <div className="flex flex-col items-center py-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <CalendarDays className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="mt-3 text-sm font-medium text-muted-foreground">
              No events scheduled
            </p>
            <p className="mt-1 text-xs text-muted-foreground/70">
              This day is free
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {events.map((event) => {
              const config = typeConfig[event.type];
              const TypeIcon = config.icon;
              const projectName = getProjectName(event.projectId);

              return (
                <div
                  key={event.id}
                  className="group rounded-lg border border-border p-3 transition-all hover:shadow-md"
                  style={{
                    borderLeftWidth: "4px",
                    borderLeftColor: event.color,
                  }}
                >
                  {/* Time */}
                  {event.time && (
                    <div className="mb-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span className="font-medium">{event.time}</span>
                    </div>
                  )}

                  {/* Title */}
                  <h4 className="text-sm font-semibold text-foreground">
                    {event.title}
                  </h4>

                  {/* Description */}
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {event.description}
                  </p>

                  {/* Footer: badge + project */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                        config.className
                      )}
                    >
                      <TypeIcon className="h-2.5 w-2.5" />
                      {config.label}
                    </span>
                    {projectName && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{
                            backgroundColor:
                              projects.find((p) => p.id === event.projectId)
                                ?.color ?? "#6366f1",
                          }}
                        />
                        {projectName}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Upcoming Events List                                                       */
/* -------------------------------------------------------------------------- */

function UpcomingEventsList({ events }: { events: CalendarEvent[] }) {
  if (events.length === 0) return null;

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="border-b border-border bg-muted/40 px-5 py-4">
        <h3 className="text-sm font-bold text-foreground">Upcoming Events</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Next {events.length} scheduled events
        </p>
      </div>
      <div className="divide-y divide-border">
        {events.map((event) => {
          const config = typeConfig[event.type];
          const TypeIcon = config.icon;
          const eventDate = parseISO(event.date);
          const projectName = getProjectName(event.projectId);

          return (
            <div
              key={event.id}
              className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-muted/30"
            >
              {/* Date column */}
              <div className="flex w-14 shrink-0 flex-col items-center">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {format(eventDate, "MMM")}
                </span>
                <span
                  className={cn(
                    "text-lg font-bold",
                    isToday(eventDate) ? "text-primary" : "text-foreground"
                  )}
                >
                  {format(eventDate, "d")}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {format(eventDate, "EEE")}
                </span>
              </div>

              {/* Divider */}
              <div
                className="h-10 w-0.5 shrink-0 rounded-full"
                style={{ backgroundColor: event.color }}
              />

              {/* Content */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="truncate text-sm font-semibold text-foreground">
                    {event.title}
                  </h4>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                      config.className
                    )}
                  >
                    <TypeIcon className="h-2.5 w-2.5" />
                    {config.label}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center gap-3 text-xs text-muted-foreground">
                  {event.time && (
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {event.time}
                    </span>
                  )}
                  {projectName && (
                    <span className="flex items-center gap-1">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{
                          backgroundColor:
                            projects.find((p) => p.id === event.projectId)
                              ?.color ?? "#6366f1",
                        }}
                      />
                      {projectName}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
