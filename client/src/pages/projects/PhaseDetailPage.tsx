import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { PageLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { cn, daysUntil, toDateInputValue } from "@/lib/utils";
import {
  ArrowLeftIcon,
  CaretUpDownIcon,
  CheckCircleIcon,
  CheckIcon,
  CircleIcon,
  PencilSimpleIcon,
  PlusIcon,
  TrashIcon,
  WarningIcon,
  XIcon,
} from "@phosphor-icons/react";
import { TASK_STATUS_LABEL, TASK_STATUS_COLOR } from "@/lib/common";
import {
  useCreateTaskApiTaskPost,
  useDeleteTaskApiTaskTaskIdDelete,
  useGetPhaseApiPhasePhaseIdGet,
  useGetProjectApiProjectProjectIdGet,
  useGetTasksApiTaskGet,
  useGetUsersApiUserGet,
  useUpdateTaskApiTaskTaskIdPut, // <- adjust to your actual orval-generated hook name
} from "@/api/orval/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Controller, useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import * as z from "zod";
import { TaskStatus } from "@/api/orval/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const formSchema = z.object({
  title: z.string().min(1),
  description: z.string(),
  start: z.string().nonempty(),
  end: z.string().nonempty(),
  status: TaskStatus,
  assignees: z.array(z.number()),
});

export default function PhaseDetailPage() {
  const { id, phaseId } = useParams();
  const { data: project } = useGetProjectApiProjectProjectIdGet(Number(id));
  const { data: phase } = useGetPhaseApiPhasePhaseIdGet(Number(phaseId));
  const { data: tasks, refetch: refetchTasks } = useGetTasksApiTaskGet({
    phase_id: Number(phaseId),
  });
  const { data: usersData } = useGetUsersApiUserGet();
  const users = usersData?.data ?? [];

  const [open, setOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<null | number>(null);

  const { mutateAsync: createTask } = useCreateTaskApiTaskPost();
  const { mutateAsync: deleteTask } = useDeleteTaskApiTaskTaskIdDelete();
  const { mutateAsync: updateTask } = useUpdateTaskApiTaskTaskIdPut();

  const defaultValues: z.infer<typeof formSchema> = {
    title: "",
    description: "",
    start: "",
    end: "",
    status: 0,
    assignees: [],
  };
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues,
  });

  const handleCreateTask = (d: z.infer<typeof formSchema>) => {
    createTask({
      data: {
        title: d.title,
        description: d.description,
        start: d.start,
        end: d.end,
        status: d.status,
        assignees: d.assignees,
        phaseId: Number(phaseId),
      },
    }).then(() => {
      refetchTasks();
      setOpen(false);
    });
  };

  const handleEditTask = (d: z.infer<typeof formSchema>) => {
    updateTask({
      taskId: editingTask!,
      data: {
        title: d.title,
        description: d.description,
        start: d.start,
        end: d.end,
        status: d.status,
        assignees: d.assignees,
        phaseId: Number(phaseId),
      },
    }).then(() => {
      refetchTasks();
      setOpen(false);
    });
  };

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
          <Button
            size="sm"
            className="gap-2"
            onClick={() => {
              setOpen(true);
              form.reset(defaultValues);
              setEditingTask(null);
            }}
          >
            <PlusIcon size={14} weight="bold" />
            New Task
          </Button>
        </div>
      }
    >
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New task</DialogTitle>
            <DialogDescription>Add a task to this phase</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={form.handleSubmit(
              editingTask ? handleEditTask : handleCreateTask,
            )}
          >
            <FieldGroup>
              <Controller
                name="title"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel htmlFor="title">Title</FieldLabel>
                    <Input {...field} />
                    <FieldError>{fieldState.error?.message}</FieldError>
                  </Field>
                )}
              />
              <Controller
                name="description"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel htmlFor="description">Description</FieldLabel>
                    <Textarea {...field} />
                    <FieldError>{fieldState.error?.message}</FieldError>
                  </Field>
                )}
              />
              <div className="flex flex-row gap-4">
                <Controller
                  name="start"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel htmlFor="start">Start</FieldLabel>
                      <Input type="date" {...field} />
                      <FieldError>{fieldState.error?.message}</FieldError>
                    </Field>
                  )}
                />
                <Controller
                  name="end"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel htmlFor="end">End</FieldLabel>
                      <Input type="date" {...field} />
                      <FieldError>{fieldState.error?.message}</FieldError>
                    </Field>
                  )}
                />
              </div>
              <div className="flex flex-row gap-4">
                <Controller
                  name="status"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel htmlFor="status">Status</FieldLabel>
                      <Select
                        name={field.name}
                        value={
                          field.value !== undefined && field.value !== null
                            ? String(field.value)
                            : ""
                        }
                        onValueChange={(value) => field.onChange(Number(value))}
                      >
                        <SelectTrigger id="status" className="w-full">
                          <SelectValue placeholder="Select a status" />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUS_GROUPS.map((group) => (
                            <SelectItem
                              key={group.status}
                              value={String(group.status)}
                            >
                              {group.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldError>{fieldState.error?.message}</FieldError>
                    </Field>
                  )}
                />
                <Controller
                  name="assignees"
                  control={form.control}
                  render={({ field, fieldState }) => {
                    const selected: number[] = field.value ?? [];

                    const toggleAssignee = (userId: number) => {
                      if (selected.includes(userId)) {
                        field.onChange(selected.filter((v) => v !== userId));
                      } else {
                        field.onChange([...selected, userId]);
                      }
                    };

                    const removeAssignee = (userId: number) => {
                      field.onChange(selected.filter((v) => v !== userId));
                    };

                    return (
                      <Field>
                        <FieldLabel htmlFor="assignees">Assignees</FieldLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              id="assignees"
                              variant="outline"
                              role="combobox"
                              className="w-full justify-between h-auto min-h-9"
                            >
                              <div className="flex flex-wrap gap-1">
                                {selected.length === 0 && (
                                  <span className="text-muted-foreground font-normal">
                                    Select assignees
                                  </span>
                                )}
                                {selected.map((userId) => {
                                  const user = users.find(
                                    (u) => u.id === userId,
                                  );
                                  if (!user) return null;
                                  return (
                                    <Badge
                                      key={userId}
                                      variant="secondary"
                                      className="flex items-center gap-1"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        removeAssignee(userId);
                                      }}
                                    >
                                      {user.name}
                                      <XIcon className="h-3 w-3 cursor-pointer" />
                                    </Badge>
                                  );
                                })}
                              </div>
                              <CaretUpDownIcon className="h-4 w-4 opacity-50 shrink-0" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                            <Command>
                              <CommandInput placeholder="Search users..." />
                              <CommandList>
                                <CommandEmpty>No user found.</CommandEmpty>
                                <CommandGroup>
                                  {users.map((user) => {
                                    const isSelected = selected.includes(
                                      user.id,
                                    );
                                    return (
                                      <CommandItem
                                        key={user.id}
                                        value={`${user.name} ${user.email}`}
                                        onSelect={() => toggleAssignee(user.id)}
                                      >
                                        <CheckIcon
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            isSelected
                                              ? "opacity-100"
                                              : "opacity-0",
                                          )}
                                        />
                                        <div className="flex flex-col">
                                          <span>{user.name}</span>
                                          <span className="text-xs text-muted-foreground">
                                            {user.email}
                                          </span>
                                        </div>
                                      </CommandItem>
                                    );
                                  })}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        <FieldError>{fieldState.error?.message}</FieldError>
                      </Field>
                    );
                  }}
                />
              </div>
            </FieldGroup>
            <div className="mt-4">
              <DialogFooter>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => {
                    setOpen(false);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {editingTask ? "Edit" : "Create"} Task
                </Button>
              </DialogFooter>
            </div>
          </form>
        </DialogContent>
      </Dialog>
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
                    {groupTasks.map((task) => {
                      const days = daysUntil(task.end);
                      const isUrgent = days <= 2 && task.status !== 2;

                      return (
                        <div
                          key={task.id}
                          className="group w-full flex items-center gap-3 p-3 rounded-lg border bg-card hover:border-foreground/20 transition-all"
                        >
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={() => {
                              setOpen(true);
                              form.reset({
                                title: task.title,
                                description: task.description ?? "",
                                start: toDateInputValue(task.start),
                                end: toDateInputValue(task.end),
                                status: task.status,
                                assignees: task.assignees.map((x) => x.id),
                              });
                              setEditingTask(task.id);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.currentTarget.click();
                              }
                            }}
                            className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer"
                          >
                            {task.status === 2 ? (
                              <CheckCircleIcon
                                size={18}
                                className="text-emerald-500 shrink-0"
                                weight="fill"
                              />
                            ) : (
                              <CircleIcon
                                size={18}
                                className="text-muted-foreground shrink-0"
                              />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {task.title}
                              </p>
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
                                {task.assignees.length > 0 && (
                                  <>
                                    <span className="text-muted-foreground/40 text-xs">
                                      ·
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                      {task.assignees
                                        .map((a) => a.name)
                                        .join(", ")}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8"
                              onClick={() => {
                                setOpen(true);
                                form.reset({
                                  title: task.title,
                                  description: task.description ?? "",
                                  start: toDateInputValue(task.start),
                                  end: toDateInputValue(task.end),
                                  status: task.status,
                                  assignees: task.assignees.map((x) => x.id),
                                });
                                setEditingTask(task.id);
                              }}
                            >
                              <PencilSimpleIcon size={14} />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="size-8 text-destructive hover:text-destructive"
                                >
                                  <TrashIcon size={14} />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Are you absolutely sure?
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => {
                                      deleteTask({ taskId: task.id }).then(
                                        () => {
                                          refetchTasks();
                                        },
                                      );
                                    }}
                                  >
                                    Continue
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </section>
      </div>
    </PageLayout>
  );
}
