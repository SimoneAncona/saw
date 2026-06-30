import { useParams, Link } from "react-router-dom";
import { PageLayout } from "@/components/layout";
import {
  MOCK_PROJECTS,
  MOCK_PHASES,
  MOCK_TASKS,
  TASK_STATUS_LABEL,
  TASK_STATUS_COLOR,
  daysUntil,
} from "@/lib/mock";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ArrowLeftIcon,
  WarningIcon,
  CheckCircleIcon,
  CircleIcon,
  ClockIcon,
  CaretRightIcon,
} from "@phosphor-icons/react";
import { CreatePhaseDialog } from "@/components/ui/create-phase-dialog";

export default function ProjectDetailPage() {
  const { id } = useParams();
  const project = MOCK_PROJECTS.find((p) => p.id === Number(id));
  const phases = MOCK_PHASES.filter((ph) => ph.projectId === Number(id));
  const tasks = MOCK_TASKS.filter((t) =>
    phases.some((ph) => ph.id === t.phaseId),
  );

  function handleCreatePhase(input: {
    projectId: number;
    name: string;
    description: string;
    start: string;
    end: string;
    color: string;
  }) {
    console.log("create phase", input);
  }

  if (!project) {
    return (
      <PageLayout title="Not found">
        <p className="text-muted-foreground text-sm">Project not found.</p>
        <Button asChild variant="ghost" size="sm" className="mt-4">
          <Link to="/projects">
            <ArrowLeftIcon size={14} className="mr-1" /> Back to projects
          </Link>
        </Button>
      </PageLayout>
    );
  }

  const now = new Date();
  const currentPhase = phases.find(
    (ph) => new Date(ph.start) <= now && new Date(ph.end) >= now,
  );
  const expiringTasks = tasks
    .filter((t) => t.status !== 2 && t.status !== 3)
    .sort((a, b) => new Date(a.end).getTime() - new Date(b.end).getTime())
    .slice(0, 5);

  const ganttStart = phases.length
    ? new Date(Math.min(...phases.map((p) => new Date(p.start).getTime())))
    : now;
  const ganttEnd = phases.length
    ? new Date(Math.max(...phases.map((p) => new Date(p.end).getTime())))
    : now;
  const totalMs = ganttEnd.getTime() - ganttStart.getTime() || 1;

  function pct(date: string) {
    return ((new Date(date).getTime() - ganttStart.getTime()) / totalMs) * 100;
  }
  function width(start: string, end: string) {
    return (
      ((new Date(end).getTime() - new Date(start).getTime()) / totalMs) * 100
    );
  }
  const todayPct = ((now.getTime() - ganttStart.getTime()) / totalMs) * 100;

  return (
    <PageLayout
      title={project.name}
      description={project.description ?? undefined}
      actions={
        <Button asChild variant="ghost" size="sm">
          <Link to="/projects">
            <ArrowLeftIcon size={14} className="mr-1" /> Projects
          </Link>
        </Button>
      }
    >
      <div className="space-y-8">
        {/* Current Phase Banner */}
        {currentPhase && (
          <div
            className="flex items-center gap-3 px-4 py-3 rounded-lg border"
            style={{
              borderColor: currentPhase.color + "40",
              backgroundColor: currentPhase.color + "0D",
            }}
          >
            <div
              className="size-2.5 rounded-full shrink-0"
              style={{ backgroundColor: currentPhase.color }}
            />
            <div>
              <p className="text-sm font-semibold">
                Current phase: {currentPhase.name}
              </p>
              {currentPhase.description && (
                <p className="text-xs text-muted-foreground">
                  {currentPhase.description}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-0.5">
                Ends{" "}
                {new Date(currentPhase.end).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
        )}

        {/* Gantt Chart */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold">Timeline</h2>
          <div className="rounded-lg border bg-card p-4 overflow-x-auto">
            {/* Header dates */}
            <div className="flex justify-between mb-3 text-xs text-muted-foreground">
              <span>
                {ganttStart.toLocaleDateString("en-GB", {
                  month: "short",
                  year: "numeric",
                })}
              </span>
              <span>
                {ganttEnd.toLocaleDateString("en-GB", {
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>

            {/* Rows */}
            <div className="space-y-2 min-w-120">
              {phases.map((phase) => (
                <div key={phase.id} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-24 shrink-0 truncate">
                    {phase.name}
                  </span>
                  <div className="relative flex-1 h-6 bg-muted rounded">
                    {/* Today line */}
                    {todayPct >= 0 && todayPct <= 100 && (
                      <div
                        className="absolute top-0 bottom-0 w-px bg-foreground/30 z-10"
                        style={{ left: `${todayPct}%` }}
                      />
                    )}
                    <div
                      className="absolute top-1 bottom-1 rounded transition-all"
                      style={{
                        left: `${pct(phase.start)}%`,
                        width: `${width(phase.start, phase.end)}%`,
                        backgroundColor: phase.color,
                        opacity: phase.id === currentPhase?.id ? 1 : 0.5,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Today label */}
            {todayPct >= 0 && todayPct <= 100 && (
              <div className="mt-2 flex">
                <div className="w-24 shrink-0" />
                <div className="relative flex-1">
                  <span
                    className="absolute text-xs text-muted-foreground -translate-x-1/2"
                    style={{ left: `${todayPct}%` }}
                  >
                    today
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Phases */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Phases</h2>
              <CreatePhaseDialog
                projectId={project.id}
                onCreate={handleCreatePhase}
              />
            </div>
            <div className="space-y-2">
              {phases.map((phase) => {
                const isPast = new Date(phase.end) < now;
                const isCurrent = phase.id === currentPhase?.id;
                return (
                  <Link
                    key={phase.id}
                    to={`/projects/${project.id}/phases/${phase.id}`}
                    className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:border-foreground/20 transition-all group"
                  >
                    <div className="mt-0.5 shrink-0">
                      {isPast ? (
                        <CheckCircleIcon
                          size={16}
                          className="text-emerald-500"
                          weight="fill"
                        />
                      ) : isCurrent ? (
                        <ClockIcon
                          size={16}
                          style={{ color: phase.color }}
                          weight="fill"
                        />
                      ) : (
                        <CircleIcon
                          size={16}
                          className="text-muted-foreground"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">{phase.name}</p>
                        {isCurrent && (
                          <span
                            className="text-[10px] px-1.5 py-0.5 rounded "
                            style={{
                              backgroundColor: phase.color + "20",
                              color: phase.color,
                            }}
                          >
                            current
                          </span>
                        )}
                      </div>
                      {phase.description && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {phase.description}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground/60 mt-1 ">
                        {new Date(phase.start).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                        })}{" "}
                        →{" "}
                        {new Date(phase.end).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <CaretRightIcon
                      size={14}
                      className="text-muted-foreground/40 group-hover:text-muted-foreground shrink-0 mt-1.5 transition-colors"
                    />
                  </Link>
                );
              })}
              {phases.length === 0 && (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  No phases yet
                </p>
              )}
            </div>
          </section>

          {/* Expiring Tasks */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold">Upcoming Deadlines</h2>
            <div className="space-y-2">
              {expiringTasks.map((task) => {
                const days = daysUntil(task.end);
                const isUrgent = days <= 2;
                return (
                  <div
                    key={task.id}
                    className="flex items-start gap-3 p-3 rounded-lg border bg-card"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {task.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span
                          className={cn(
                            "text-xs px-1.5 py-0.5 rounded ",
                            TASK_STATUS_COLOR[task.status],
                          )}
                        >
                          {TASK_STATUS_LABEL[task.status]}
                        </span>
                        <span
                          className={cn(
                            "text-xs flex items-center gap-1",
                            isUrgent
                              ? "text-destructive"
                              : "text-muted-foreground",
                          )}
                        >
                          {isUrgent && <WarningIcon size={11} />}
                          {days < 0
                            ? `${Math.abs(days)}d overdue`
                            : days === 0
                              ? "Due today"
                              : `${days}d left`}
                        </span>
                      </div>
                      {task.assignees.length > 0 && (
                        <p className="text-xs text-muted-foreground/60 mt-1">
                          {task.assignees.map((a) => a.name).join(", ")}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
              {expiringTasks.length === 0 && (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  No upcoming deadlines
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </PageLayout>
  );
}
