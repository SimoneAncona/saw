import type { ProjectResponse } from "@/api/orval/schemas/projectResponse.zod";
import type { TaskResponse } from "@/api/orval/schemas/taskResponse.zod";
import type { DocumentResponse } from "@/api/orval/schemas/documentResponse.zod";
import type { PhaseResponse } from "@/api/orval/schemas/phaseResponse.zod";

export const MOCK_PROJECTS: ProjectResponse[] = [
  {
    id: 1,
    name: "Platform Redesign",
    color: "#6366F1",
    description: "Full redesign of the core platform UI",
    createdAt: "2026-01-10T10:00:00Z",
    updatedAt: "2026-06-20T14:30:00Z",
  },
  {
    id: 2,
    name: "Mobile App",
    color: "#10B981",
    description: "React Native mobile companion app",
    createdAt: "2026-02-01T09:00:00Z",
    updatedAt: "2026-06-25T11:00:00Z",
  },
  {
    id: 3,
    name: "API Gateway",
    color: "#F59E0B",
    description: "Unified API gateway and rate limiter",
    createdAt: "2026-03-15T08:00:00Z",
    updatedAt: "2026-06-28T09:00:00Z",
  },
  {
    id: 4,
    name: "Data Pipeline",
    color: "#EF4444",
    description: "ETL pipeline for analytics",
    createdAt: "2026-04-01T10:00:00Z",
    updatedAt: null,
  },
];

export const MOCK_TASKS: TaskResponse[] = [
  {
    id: 1,
    title: "Design system tokens",
    description: "Define color, spacing, and typography tokens",
    phaseId: 1,
    start: "2026-06-20T09:00:00Z",
    end: "2026-06-30T18:00:00Z",
    status: 1,
    assignees: [{ id: 1, name: "Simone", email: "simone@example.com", createdAt: "2026-01-01T00:00:00Z", updatedAt: null }],
    createdAt: "2026-06-20T09:00:00Z",
    updatedAt: null,
  },
  {
    id: 2,
    title: "Auth flow implementation",
    description: "JWT with refresh tokens",
    phaseId: 2,
    start: "2026-06-25T09:00:00Z",
    end: "2026-07-02T18:00:00Z",
    status: 1,
    assignees: [{ id: 1, name: "Simone", email: "simone@example.com", createdAt: "2026-01-01T00:00:00Z", updatedAt: null }],
    createdAt: "2026-06-25T09:00:00Z",
    updatedAt: null,
  },
  {
    id: 3,
    title: "Database migrations",
    description: "Alembic migrations for v2 schema",
    phaseId: 1,
    start: "2026-06-28T09:00:00Z",
    end: "2026-07-01T18:00:00Z",
    status: 0,
    assignees: [],
    createdAt: "2026-06-28T09:00:00Z",
    updatedAt: null,
  },
];

export const MOCK_DOCUMENTS: DocumentResponse[] = [
  {
    id: "d1a2b3c4-0000-0000-0000-000000000001",
    filename: "design-spec-v2.pdf",
    size: 2048000,
    project: MOCK_PROJECTS[0],
    createdAt: "2026-06-27T15:00:00Z",
    updatedAt: "2026-06-28T10:00:00Z",
  },
  {
    id: "d1a2b3c4-0000-0000-0000-000000000002",
    filename: "api-contracts.pdf",
    size: 512000,
    project: MOCK_PROJECTS[2],
    createdAt: "2026-06-26T12:00:00Z",
    updatedAt: "2026-06-27T09:00:00Z",
  },
  {
    id: "d1a2b3c4-0000-0000-0000-000000000003",
    filename: "mobile-wireframes.fig",
    size: 8192000,
    project: MOCK_PROJECTS[1],
    createdAt: "2026-06-25T11:00:00Z",
    updatedAt: null,
  },
];

export const MOCK_PHASES: PhaseResponse[] = [
  {
    id: 1,
    name: "Discovery",
    color: "#6366F1",
    description: "Research and requirements gathering",
    projectId: 1,
    start: "2026-01-10T00:00:00Z",
    end: "2026-02-28T00:00:00Z",
    createdAt: "2026-01-10T00:00:00Z",
    updatedAt: null,
  },
  {
    id: 2,
    name: "Design",
    color: "#8B5CF6",
    description: "UI/UX design and prototyping",
    projectId: 1,
    start: "2026-03-01T00:00:00Z",
    end: "2026-04-30T00:00:00Z",
    createdAt: "2026-01-10T00:00:00Z",
    updatedAt: null,
  },
  {
    id: 3,
    name: "Development",
    color: "#06B6D4",
    description: "Frontend and backend implementation",
    projectId: 1,
    start: "2026-05-01T00:00:00Z",
    end: "2026-07-31T00:00:00Z",
    createdAt: "2026-01-10T00:00:00Z",
    updatedAt: null,
  },
  {
    id: 4,
    name: "QA",
    color: "#F59E0B",
    description: "Testing and bug fixes",
    projectId: 1,
    start: "2026-08-01T00:00:00Z",
    end: "2026-08-31T00:00:00Z",
    createdAt: "2026-01-10T00:00:00Z",
    updatedAt: null,
  },
];

export const TASK_STATUS_LABEL: Record<number, string> = {
  0: "Todo",
  1: "In Progress",
  2: "Done",
  3: "Suspended",
};

export const TASK_STATUS_COLOR: Record<number, string> = {
  0: "bg-muted text-muted-foreground",
  1: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  2: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  3: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
};

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function daysUntil(dateStr: string): number {
  const now = new Date();
  const date = new Date(dateStr);
  return Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}
