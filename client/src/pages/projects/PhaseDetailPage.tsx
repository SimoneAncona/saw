import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { PageLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { cn, daysUntil } from "@/lib/utils";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  CircleIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import { TASK_STATUS_LABEL, TASK_STATUS_COLOR } from "@/lib/mock";
import { CreateTaskDialog } from "@/components/ui/create-task-dialog";
import { TaskDetailModal } from "@/components/ui/task-detail-modal";
import type { TaskResponse } from "@/api/orval/schemas/taskResponse.zod";
import {
  useGetPhaseApiPhasePhaseIdGet,
  useGetProjectApiProjectProjectIdGet,
  useGetTasksApiTaskGet,
} from "@/api/orval/api";

export default function PhaseDetailPage() {
  const { id, phaseId } = useParams();
  const { data: project } = useGetProjectApiProjectProjectIdGet(Number(id));
  const { data: phase } = useGetPhaseApiPhasePhaseIdGet(Number(phaseId));
  const { data: tasks } = useGetTasksApiTaskGet({ phase_id: Number(phaseId) });

  const [selectedTask, setSelectedTask] = useState<TaskResponse | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  function openTask(task: TaskResponse) {
    setSelectedTask(task);
    setModalOpen(true);
  }

  function handleCreateTask(input: {
    phaseId: number;
    title: string;
    description: string;
    start: string;
    end: string;
    status: number;
  }) {
    console.log("create task", input);
  }

  if (!project || !phase || !tasks) {
    return (
      <PageLayout title="Not found">
        <p className="text-muted-foreground text-sm">Phase not found.</p>
        <Button asChild variant="ghost" size="sm" className="mt-4">
          <Link to={`/projects/${id}`}>
            <ArrowLeftIcon size={14} className="mr-1" /> Back to project
          </Link>
        </Button>
      </PageLayout>
    );
  }

  const done = tasks.data.filter((t) => t.status === 2).length;

  const STATUS_GROUPS: { status: number; label: string }[] = [
    { status: 0, label: "To do" },
    { status: 1, label: "In progress" },
    { status: 3, label: "Suspended" },
    { status: 2, label: "Done" },
  ];

  return (
    <PageLayout
      title={phase.name}
      description={`${project.name} · ${done}/${tasks.total} tasks done`}
      actions={
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link to={`/projects/${id}`}>
              <ArrowLeftIcon size={14} className="mr-1" /> Project
            </Link>
          </Button>
          <CreateTaskDialog phaseId={phase.id} onCreate={handleCreateTask} />
        </div>
      }
    >
      <div className="space-y-6">
        {phase.description && (
          <div
            className="flex items-center gap-3 px-4 py-3 rounded-lg border"
            style={{
              borderColor: phase.color + "40",
              backgroundColor: phase.color + "0D",
            }}
          >
            <div
              className="size-2.5 rounded-full shrink-0"
              style={{ backgroundColor: phase.color }}
            />
            <div>
              <p className="text-sm">{phase.description}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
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
          </div>
        )}

        <section className="space-y-6">
          <h2 className="text-sm font-semibold">Tasks</h2>
          {tasks.total === 0 ? (
            <div className="py-16 text-center">
              <CircleIcon
                size={32}
                className="mx-auto text-muted-foreground/40 mb-3"
              />
              <p className="text-sm text-muted-foreground">
                No tasks in this phase yet
              </p>
            </div>
          ) : (
            STATUS_GROUPS.map(({ status, label }) => {
              const groupTasks = tasks.data.filter((t) => t.status === status);
              if (groupTasks.length === 0) return null;
              return (
                <div key={status} className="space-y-2">
                  <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                    {label}
                    <span className="text-muted-foreground/50 normal-case font-normal">
                      {groupTasks.length}
                    </span>
                  </h3>
                  <div className="space-y-2">
                    {groupTasks.map((task) => (
                      <TaskRow key={task.id} task={task} onOpen={openTask} />
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </section>
      </div>

      <TaskDetailModal
        task={selectedTask}
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </PageLayout>
  );
}

function TaskRow({
  task,
  onOpen,
}: {
  task: TaskResponse;
  onOpen: (task: TaskResponse) => void;
}) {
  const days = daysUntil(task.end);
  const isUrgent = days <= 2 && task.status !== 2;

  return (
    <button
      onClick={() => onOpen(task)}
      className="w-full text-left flex items-center gap-3 p-3 rounded-lg border bg-card hover:border-foreground/20 transition-all"
    >
      {task.status === 2 ? (
        <CheckCircleIcon
          size={18}
          className="text-emerald-500 shrink-0"
          weight="fill"
        />
      ) : (
        <CircleIcon size={18} className="text-muted-foreground shrink-0" />
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{task.title}</p>
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          <span
            className={cn(
              "text-xs px-1.5 py-0.5 rounded",
              TASK_STATUS_COLOR[task.status],
            )}
          >
            {TASK_STATUS_LABEL[task.status]}
          </span>
          <span
            className={cn(
              "text-xs flex items-center gap-1",
              isUrgent ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {isUrgent && <WarningIcon size={11} />}
            {days < 0
              ? `${Math.abs(days)}d overdue`
              : days === 0
                ? "Due today"
                : `${days}d left`}
          </span>
          {task.assignees.length > 0 && (
            <>
              <span className="text-muted-foreground/40 text-xs">·</span>
              <span className="text-xs text-muted-foreground">
                {task.assignees.map((a) => a.name).join(", ")}
              </span>
            </>
          )}
        </div>
      </div>
    </button>
  );
}
