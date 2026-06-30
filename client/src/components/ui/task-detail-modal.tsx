import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  CalendarIcon,
  PencilSimpleIcon,
  TrashIcon,
  UsersIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import { TASK_STATUS_LABEL, TASK_STATUS_COLOR, daysUntil } from "@/lib/mock";
import type { TaskResponse } from "@/api/orval/schemas/taskResponse.zod";

interface TaskDetailModalProps {
  task: TaskResponse | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TaskDetailModal({
  task,
  open,
  onOpenChange,
}: TaskDetailModalProps) {
  if (!task) return null;

  const days = daysUntil(task.end);
  const isUrgent = days <= 2 && task.status !== 2;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "text-xs px-1.5 py-0.5 rounded",
                TASK_STATUS_COLOR[task.status],
              )}
            >
              {TASK_STATUS_LABEL[task.status]}
            </span>
            {isUrgent && (
              <span className="text-xs flex items-center gap-1 text-destructive">
                <WarningIcon size={11} />
                {days < 0
                  ? `${Math.abs(days)}d overdue`
                  : days === 0
                    ? "Due today"
                    : `${days}d left`}
              </span>
            )}
          </div>
          <DialogTitle className="text-lg">{task.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {task.description && (
            <p className="text-sm text-muted-foreground">{task.description}</p>
          )}

          <div className="flex items-center gap-2 text-sm">
            <CalendarIcon size={15} className="text-muted-foreground" />
            <span>
              {task.start
                ? new Date(task.start).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                  })
                : "—"}{" "}
              →{" "}
              {new Date(task.end).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>

          {task.assignees.length > 0 && (
            <div className="flex items-start gap-2 text-sm">
              <UsersIcon size={15} className="text-muted-foreground mt-0.5" />
              <div className="flex flex-wrap gap-1.5">
                {task.assignees.map((a) => (
                  <span
                    key={a.id}
                    className="text-xs px-2 py-0.5 rounded-full bg-muted"
                  >
                    {a.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex sm:justify-between">
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:text-destructive gap-2"
          >
            <TrashIcon size={14} />
            Delete
          </Button>
          <Button size="sm" variant="outline" className="gap-2">
            <PencilSimpleIcon size={14} />
            Edit task
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
