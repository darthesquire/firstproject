import { Todo, Project, CalendarEvent, KanbanCard, User, Activity } from "./types";

export const users: User[] = [
  { id: "u1", name: "Alex Johnson", email: "alex@company.com", avatar: "AJ", role: "Project Manager", department: "Engineering" },
  { id: "u2", name: "Sarah Chen", email: "sarah@company.com", avatar: "SC", role: "Frontend Developer", department: "Engineering" },
  { id: "u3", name: "Mike Rivera", email: "mike@company.com", avatar: "MR", role: "Backend Developer", department: "Engineering" },
  { id: "u4", name: "Emily Davis", email: "emily@company.com", avatar: "ED", role: "Designer", department: "Design" },
  { id: "u5", name: "Tom Wilson", email: "tom@company.com", avatar: "TW", role: "QA Engineer", department: "Engineering" },
  { id: "u6", name: "Lisa Park", email: "lisa@company.com", avatar: "LP", role: "Product Owner", department: "Product" },
];

export const projects: Project[] = [
  { id: "p1", name: "Website Redesign", description: "Complete overhaul of the company website with modern design system", status: "active", color: "#6366f1", progress: 65, startDate: "2026-01-15", endDate: "2026-03-30", memberIds: ["u1", "u2", "u4"], todoCount: 24, completedTodoCount: 16 },
  { id: "p2", name: "Mobile App v2", description: "Major update to the mobile application with new features", status: "active", color: "#ec4899", progress: 30, startDate: "2026-02-01", endDate: "2026-05-15", memberIds: ["u1", "u3", "u5"], todoCount: 40, completedTodoCount: 12 },
  { id: "p3", name: "API Migration", description: "Migrate REST API to GraphQL with improved performance", status: "on-hold", color: "#f59e0b", progress: 15, startDate: "2026-01-20", endDate: "2026-04-01", memberIds: ["u3", "u5"], todoCount: 18, completedTodoCount: 3 },
  { id: "p4", name: "Design System", description: "Build comprehensive design system with reusable components", status: "active", color: "#10b981", progress: 80, startDate: "2025-11-01", endDate: "2026-02-28", memberIds: ["u2", "u4", "u6"], todoCount: 32, completedTodoCount: 26 },
  { id: "p5", name: "Analytics Dashboard", description: "Real-time analytics dashboard for business insights", status: "completed", color: "#8b5cf6", progress: 100, startDate: "2025-10-01", endDate: "2026-01-15", memberIds: ["u1", "u2", "u3"], todoCount: 20, completedTodoCount: 20 },
];

export const todos: Todo[] = [
  { id: "t1", title: "Design new landing page wireframes", description: "Create low and high fidelity wireframes for the new landing page", status: "done", priority: "high", dueDate: "2026-02-01", projectId: "p1", assigneeId: "u4", tags: ["design", "wireframe"], createdAt: "2026-01-16", completedAt: "2026-01-30" },
  { id: "t2", title: "Implement responsive navigation", description: "Build mobile-first responsive navigation component with hamburger menu", status: "in-progress", priority: "high", dueDate: "2026-02-10", projectId: "p1", assigneeId: "u2", tags: ["frontend", "responsive"], createdAt: "2026-01-20", completedAt: null },
  { id: "t3", title: "Set up CI/CD pipeline", description: "Configure GitHub Actions for automated testing and deployment", status: "todo", priority: "medium", dueDate: "2026-02-15", projectId: "p2", assigneeId: "u3", tags: ["devops", "automation"], createdAt: "2026-02-01", completedAt: null },
  { id: "t4", title: "Write API documentation", description: "Document all REST endpoints with examples and schemas", status: "todo", priority: "low", dueDate: "2026-02-20", projectId: "p3", assigneeId: "u3", tags: ["documentation"], createdAt: "2026-01-25", completedAt: null },
  { id: "t5", title: "User authentication flow", description: "Implement OAuth 2.0 authentication with social login providers", status: "in-progress", priority: "urgent", dueDate: "2026-02-08", projectId: "p2", assigneeId: "u3", tags: ["auth", "backend"], createdAt: "2026-02-01", completedAt: null },
  { id: "t6", title: "Component library audit", description: "Review and document all existing UI components for the design system", status: "done", priority: "medium", dueDate: "2026-01-28", projectId: "p4", assigneeId: "u4", tags: ["design", "audit"], createdAt: "2026-01-10", completedAt: "2026-01-27" },
  { id: "t7", title: "Performance optimization", description: "Optimize page load times and reduce bundle size", status: "todo", priority: "high", dueDate: "2026-02-18", projectId: "p1", assigneeId: "u2", tags: ["performance", "frontend"], createdAt: "2026-02-03", completedAt: null },
  { id: "t8", title: "Database schema design", description: "Design normalized database schema for the mobile app", status: "done", priority: "high", dueDate: "2026-02-05", projectId: "p2", assigneeId: "u3", tags: ["database", "backend"], createdAt: "2026-01-28", completedAt: "2026-02-04" },
  { id: "t9", title: "User testing sessions", description: "Conduct usability testing sessions with 10 participants", status: "todo", priority: "medium", dueDate: "2026-02-25", projectId: "p1", assigneeId: "u6", tags: ["testing", "ux"], createdAt: "2026-02-05", completedAt: null },
  { id: "t10", title: "Implement dark mode", description: "Add dark mode support across all components and pages", status: "in-progress", priority: "medium", dueDate: "2026-02-12", projectId: "p4", assigneeId: "u2", tags: ["frontend", "design"], createdAt: "2026-02-01", completedAt: null },
  { id: "t11", title: "Set up error tracking", description: "Integrate Sentry for error monitoring and alerting", status: "todo", priority: "medium", dueDate: "2026-02-14", projectId: "p2", assigneeId: "u5", tags: ["monitoring", "devops"], createdAt: "2026-02-03", completedAt: null },
  { id: "t12", title: "Create onboarding flow", description: "Design and implement new user onboarding experience", status: "todo", priority: "high", dueDate: "2026-02-22", projectId: "p2", assigneeId: "u4", tags: ["ux", "frontend"], createdAt: "2026-02-06", completedAt: null },
];

export const calendarEvents: CalendarEvent[] = [
  { id: "e1", title: "Sprint Planning", description: "Plan sprint 14 tasks and priorities", date: "2026-02-09", endDate: null, time: "10:00", color: "#6366f1", projectId: "p1", type: "meeting" },
  { id: "e2", title: "Design Review", description: "Review landing page designs with stakeholders", date: "2026-02-10", endDate: null, time: "14:00", color: "#ec4899", projectId: "p1", type: "meeting" },
  { id: "e3", title: "Auth Feature Deadline", description: "Authentication flow must be completed", date: "2026-02-08", endDate: null, time: null, color: "#ef4444", projectId: "p2", type: "deadline" },
  { id: "e4", title: "Mobile App Beta", description: "Beta release for internal testing", date: "2026-02-28", endDate: null, time: null, color: "#10b981", projectId: "p2", type: "milestone" },
  { id: "e5", title: "Team Standup", description: "Daily standup meeting", date: "2026-02-07", endDate: null, time: "09:00", color: "#6366f1", projectId: null, type: "meeting" },
  { id: "e6", title: "Code Review Session", description: "Review PRs for the navigation component", date: "2026-02-11", endDate: null, time: "11:00", color: "#f59e0b", projectId: "p1", type: "meeting" },
  { id: "e7", title: "Design System v1 Launch", description: "Official launch of design system v1", date: "2026-02-28", endDate: null, time: null, color: "#10b981", projectId: "p4", type: "milestone" },
  { id: "e8", title: "User Testing", description: "First round of user testing sessions", date: "2026-02-25", endDate: "2026-02-27", time: "13:00", color: "#8b5cf6", projectId: "p1", type: "meeting" },
  { id: "e9", title: "Performance Review Deadline", description: "Submit all optimization improvements", date: "2026-02-18", endDate: null, time: null, color: "#ef4444", projectId: "p1", type: "deadline" },
  { id: "e10", title: "Retrospective", description: "Sprint 13 retrospective", date: "2026-02-07", endDate: null, time: "16:00", color: "#6366f1", projectId: null, type: "meeting" },
  { id: "e11", title: "API Planning", description: "Plan GraphQL schema migration", date: "2026-02-12", endDate: null, time: "10:00", color: "#f59e0b", projectId: "p3", type: "meeting" },
  { id: "e12", title: "Client Demo", description: "Demo website redesign progress to client", date: "2026-02-14", endDate: null, time: "15:00", color: "#ec4899", projectId: "p1", type: "meeting" },
];

export const kanbanCards: KanbanCard[] = [
  { id: "k1", title: "Research animation libraries", description: "Evaluate Framer Motion, React Spring for page transitions", column: "backlog", priority: "low", assigneeId: "u2", projectId: "p1", tags: ["research"], order: 0 },
  { id: "k2", title: "Set up GraphQL server", description: "Initialize Apollo Server with TypeScript", column: "backlog", priority: "medium", assigneeId: "u3", projectId: "p3", tags: ["backend"], order: 1 },
  { id: "k3", title: "Design email templates", description: "Create transactional email templates for notifications", column: "todo", priority: "medium", assigneeId: "u4", projectId: "p2", tags: ["design"], order: 0 },
  { id: "k4", title: "Implement search functionality", description: "Add full-text search across projects and todos", column: "todo", priority: "high", assigneeId: "u2", projectId: "p1", tags: ["frontend", "feature"], order: 1 },
  { id: "k5", title: "Build notification system", description: "Real-time notifications with WebSocket support", column: "in-progress", priority: "high", assigneeId: "u3", projectId: "p2", tags: ["backend", "feature"], order: 0 },
  { id: "k6", title: "Responsive dashboard layout", description: "Make dashboard fully responsive for tablet and mobile", column: "in-progress", priority: "medium", assigneeId: "u2", projectId: "p1", tags: ["frontend", "responsive"], order: 1 },
  { id: "k7", title: "Write unit tests for auth", description: "Test coverage for authentication module", column: "review", priority: "high", assigneeId: "u5", projectId: "p2", tags: ["testing"], order: 0 },
  { id: "k8", title: "Update color tokens", description: "Update design token colors to match new brand", column: "review", priority: "medium", assigneeId: "u4", projectId: "p4", tags: ["design"], order: 1 },
  { id: "k9", title: "Fix login redirect bug", description: "Users not redirected after OAuth login on mobile", column: "done", priority: "urgent", assigneeId: "u3", projectId: "p2", tags: ["bug"], order: 0 },
  { id: "k10", title: "Add loading skeletons", description: "Add skeleton loaders for all data-fetching pages", column: "done", priority: "low", assigneeId: "u2", projectId: "p1", tags: ["ux"], order: 1 },
];

export const activities: Activity[] = [
  { id: "a1", userId: "u2", action: "completed task", target: "Design new landing page wireframes", timestamp: "2026-02-07T09:15:00", type: "todo" },
  { id: "a2", userId: "u3", action: "started working on", target: "User authentication flow", timestamp: "2026-02-07T08:30:00", type: "todo" },
  { id: "a3", userId: "u4", action: "moved to review", target: "Update color tokens", timestamp: "2026-02-07T10:00:00", type: "kanban" },
  { id: "a4", userId: "u1", action: "created project", target: "Mobile App v2", timestamp: "2026-02-06T14:00:00", type: "project" },
  { id: "a5", userId: "u6", action: "scheduled meeting", target: "Sprint Planning", timestamp: "2026-02-06T11:30:00", type: "calendar" },
  { id: "a6", userId: "u5", action: "completed task", target: "Write unit tests for auth", timestamp: "2026-02-06T16:45:00", type: "todo" },
  { id: "a7", userId: "u2", action: "moved to in-progress", target: "Responsive dashboard layout", timestamp: "2026-02-06T09:00:00", type: "kanban" },
  { id: "a8", userId: "u3", action: "completed task", target: "Fix login redirect bug", timestamp: "2026-02-05T17:30:00", type: "todo" },
];
