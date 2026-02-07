export type Priority = "low" | "medium" | "high" | "urgent";
export type TodoStatus = "todo" | "in-progress" | "done";
export type ProjectStatus = "active" | "on-hold" | "completed" | "archived";
export type KanbanColumn = "backlog" | "todo" | "in-progress" | "review" | "done";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  department: string;
}

export interface Todo {
  id: string;
  title: string;
  description: string;
  status: TodoStatus;
  priority: Priority;
  dueDate: string | null;
  projectId: string | null;
  assigneeId: string | null;
  tags: string[];
  createdAt: string;
  completedAt: string | null;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  color: string;
  progress: number;
  startDate: string;
  endDate: string | null;
  memberIds: string[];
  todoCount: number;
  completedTodoCount: number;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  endDate: string | null;
  time: string | null;
  color: string;
  projectId: string | null;
  type: "meeting" | "deadline" | "milestone" | "reminder";
}

export interface KanbanCard {
  id: string;
  title: string;
  description: string;
  column: KanbanColumn;
  priority: Priority;
  assigneeId: string | null;
  projectId: string | null;
  tags: string[];
  order: number;
}

export interface Activity {
  id: string;
  userId: string;
  action: string;
  target: string;
  timestamp: string;
  type: "todo" | "project" | "calendar" | "kanban" | "team";
}
