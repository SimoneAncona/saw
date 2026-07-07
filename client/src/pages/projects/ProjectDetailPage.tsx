import { useParams, Link, useNavigate } from "react-router-dom";
import { PageLayout } from "@/components/layout";
import { TASK_STATUS_LABEL, TASK_STATUS_COLOR } from "@/lib/common";
import { Button } from "@/components/ui/button";
import { cn, daysUntil, toDateInputValue } from "@/lib/utils";
import {
  ArrowLeftIcon,
  WarningIcon,
  CheckCircleIcon,
  CircleIcon,
  ClockIcon,
  CaretRightIcon,
  PlusIcon,
  PencilSimpleIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import {
  useCreatePhaseApiPhasePost,
  useDeletePhaseApiPhasePhaseIdDelete,
  useGetPhasesApiPhaseGet,
  useGetProjectApiProjectProjectIdGet,
  useGetTasksApiTaskGet,
  useUpdatePhaseApiPhasePhaseIdPut,
} from "@/api/orval/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import * as z from "zod";
import { Color } from "@/api/orval/schemas";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { PHASE_COLORS } from "@/lib/common";
import { useEffect, useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
  name: z.string().min(1),
  color: Color,
  description: z.string(),
  start: z.string().nonempty(),
  end: z.string().nonempty(),
});

export default function ProjectDetailPage() {
  const { id } = useParams();
  const [open, setOpen] = useState(false);
  const [editingPhase, setEditingPhase] = useState<null | number>(null);
  const navigate = useNavigate();
  const { data: project } = useGetProjectApiProjectProjectIdGet(Number(id));
  const { data: phases, refetch: refetchPhases } = useGetPhasesApiPhaseGet({
    project_id: Number(id),
  });
  const { data: tasks } = useGetTasksApiTaskGet({ project_id: Number(id) });

  const { mutateAsync: createPhase } = useCreatePhaseApiPhasePost();
  const { mutateAsync: updatePhase } = useUpdatePhaseApiPhasePhaseIdPut();
  const { mutateAsync: deletePhase } = useDeletePhaseApiPhasePhaseIdDelete();

  const defaultValues: z.infer<typeof formSchema> = {
    name: "",
    color: "blue",
    description: "",
    start: "",
    end: "",
  };
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues,
  });

  const handlePhaseCreate = (d: z.infer<typeof formSchema>) => {
    createPhase({
      data: {
        name: d.name,
        description: d.description ? d.description : null,
        color: d.color,
        projectId: Number(id),
        start: d.start,
        end: d.end,
      },
    }).then(() => {
      refetchPhases();
      setOpen(false);
    });
  };

  const handlePhaseEdit = (d: z.infer<typeof formSchema>) => {
    updatePhase({
      phaseId: editingPhase!,
      data: {
        name: d.name,
        description: d.description ? d.description : null,
        color: d.color,
        projectId: Number(id),
        start: d.start,
        end: d.end,
      },
    }).then(() => {
      refetchPhases();
      setOpen(false);
    });
  };

  useEffect(() => {
    if (project) {
      let recent: number[] = JSON.parse(
        localStorage.getItem("recent_projects") ?? "[]",
      );
      if (recent.includes(Number(id))) return;
      recent = [Number(id), ...recent];
      recent = recent.slice(0, 3);
      localStorage.setItem("recent_projects", JSON.stringify(recent));
    }
  }, [project, id]);

  if (!project || !phases || !tasks) {
    return <></>;
  }

  const now = new Date();
  const currentPhase = phases.data.find(
    (ph) => new Date(ph.start) <= now && new Date(ph.end) >= now,
  );
  const expiringTasks = tasks.data
    .filter((t) => t.status !== 2 && t.status !== 3)
    .sort((a, b) => new Date(a.end).getTime() - new Date(b.end).getTime())
    .slice(0, 5);

  const ganttStart = phases.total
    ? new Date(Math.min(...phases.data.map((p) => new Date(p.start).getTime())))
    : now;
  const ganttEnd = phases.total
    ? new Date(Math.max(...phases.data.map((p) => new Date(p.end).getTime())))
    : now;
  const totalMs = ganttEnd.getTime() - ganttStart.getTime() || 1;

  const weekTicks = (() => {
    const ticks: Date[] = [];
    const d = new Date(ganttStart);
    while (d <= ganttEnd) {
      ticks.push(new Date(d));
      d.setDate(d.getDate() + 7);
    }
    return ticks;
  })();

  const formatTick = (date: Date) =>
    date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });

  function pct(date: Date) {
    return ((date.getTime() - ganttStart.getTime()) / totalMs) * 100;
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
          <div className="flex items-center gap-3 px-4 py-3 rounded-lg border">
            <div
              className={cn(
                "size-2.5 rounded-full shrink-0",
                PHASE_COLORS.find((x) => x.value === currentPhase.color)!
                  .bgClass,
              )}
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
            <div className="space-y-2 min-w-120 relative">
              {/* Week gridlines, spanning behind all rows */}
              <div className="pointer-events-none absolute inset-0 ml-26">
                {weekTicks.map((tick, i) => (
                  <div
                    key={i}
                    className="absolute top-0 bottom-0 w-px bg-border"
                    style={{ left: `${pct(tick)}%` }}
                  />
                ))}
              </div>

              {phases.data.map((phase) => (
                <div key={phase.id} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-24 shrink-0 truncate">
                    {phase.name}
                  </span>
                  <div className="relative flex-1 h-6 bg-muted rounded">
                    {/* Week tick lines (repeated per-row so they sit above the bg-muted rect) */}
                    {weekTicks.map((tick, i) => (
                      <div
                        key={i}
                        className="absolute top-0 bottom-0 w-px bg-foreground/10 z-10"
                        style={{ left: `${pct(tick)}%` }}
                      />
                    ))}

                    {/* Today line */}
                    {todayPct >= 0 && todayPct <= 100 && (
                      <div
                        className="absolute top-0 bottom-0 w-px bg-foreground/30 z-10"
                        style={{ left: `${todayPct}%` }}
                      />
                    )}

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div
                          onClick={() => {
                            navigate(`/projects/${id}/phases/${phase.id}`);
                          }}
                          className={cn(
                            "absolute top-1 bottom-1 rounded transition-all cursor-pointer",
                            PHASE_COLORS.find((x) => x.value == phase.color)
                              ?.bgClass,
                          )}
                          style={{
                            left: `${pct(new Date(phase.start))}%`,
                            width: `${width(phase.start, phase.end)}%`,
                            opacity: phase.id === currentPhase?.id ? 1 : 0.5,
                          }}
                        />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-xs">
                          {phase.name}:{" "}
                          {new Date(phase.start).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                          })}{" "}
                          –{" "}
                          {new Date(phase.end).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                          })}
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </div>
              ))}
            </div>

            {/* Week + today labels */}
            <div className="mt-2 flex">
              <div className="w-24 shrink-0" />
              <div className="relative flex-1 h-4">
                {weekTicks.map((tick, i) => (
                  <span
                    key={i}
                    className="absolute text-[10px] text-muted-foreground -translate-x-1/2"
                    style={{ left: `${pct(tick)}%` }}
                  >
                    {formatTick(tick)}
                  </span>
                ))}
                {todayPct >= 0 && todayPct <= 100 && (
                  <span
                    className="absolute text-xs font-medium text-foreground -translate-x-1/2"
                    style={{ left: `${todayPct}%` }}
                  >
                    today
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Phases */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Phases</h2>
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-2"
                    onClick={() => {
                      setOpen(true);
                      form.reset(defaultValues);
                      setEditingPhase(null);
                    }}
                  >
                    <PlusIcon size={14} weight="bold" />
                    Add Phase
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>
                      {editingPhase ? "Edit" : "New"} phase
                    </DialogTitle>
                    <DialogDescription>
                      Add a phase to track a stage of this project's timeline.
                    </DialogDescription>
                  </DialogHeader>
                  <form
                    onSubmit={form.handleSubmit(
                      editingPhase ? handlePhaseEdit : handlePhaseCreate,
                    )}
                  >
                    <FieldGroup>
                      <Controller
                        name="name"
                        control={form.control}
                        render={({ field, fieldState }) => (
                          <Field>
                            <FieldLabel htmlFor="name">Name</FieldLabel>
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
                            <FieldLabel htmlFor="description">
                              Description
                            </FieldLabel>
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
                              <FieldError>
                                {fieldState.error?.message}
                              </FieldError>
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
                              <FieldError>
                                {fieldState.error?.message}
                              </FieldError>
                            </Field>
                          )}
                        />
                      </div>
                      <Controller
                        name="color"
                        control={form.control}
                        defaultValue="blue"
                        render={({ field }) => (
                          <Field>
                            <FieldLabel>Phase Color</FieldLabel>
                            <RadioGroup
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              className="flex flex-wrap gap-3 mt-2"
                            >
                              {PHASE_COLORS.map((color) => (
                                <div
                                  key={color.value}
                                  className="flex items-center"
                                >
                                  <RadioGroupItem
                                    value={color.value}
                                    id={`color-${color.value}`}
                                    className="sr-only" // Hides the default standard radio circle
                                  />
                                  <label
                                    htmlFor={`color-${color.value}`}
                                    className={`
                                              h-8 w-8 rounded-full cursor-pointer transition-all border-2
                                              ${color.bgClass}
                                              ${
                                                field.value === color.value
                                                  ? "border-foreground scale-110 ring-2 ring-ring ring-offset-2"
                                                  : "border-transparent opacity-80 hover:opacity-100"
                                              }
                                            `}
                                    title={color.label}
                                  />
                                </div>
                              ))}
                            </RadioGroup>
                          </Field>
                        )}
                      ></Controller>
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
                          {editingPhase ? "Edit" : "Create"} Phase
                        </Button>
                      </DialogFooter>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
            <div className="space-y-2">
              {phases.data.map((phase) => {
                const isPast = new Date(phase.end) < now;
                const isCurrent = phase.id === currentPhase?.id;
                return (
                  <div
                    key={phase.id}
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
                          className={
                            PHASE_COLORS.find((x) => x.value === phase.color)!
                              .txtClass
                          }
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
                      <div
                        className="flex items-center gap-2"
                        onClick={() => {
                          navigate(
                            `/projects/${phase.projectId}/phases/${phase.id}`,
                          );
                        }}
                      >
                        <p className="text-sm font-medium hover:underline hover:cursor-pointer">
                          {phase.name}
                        </p>
                        {isCurrent && (
                          <span
                            className={cn(
                              "text-[10px] px-1.5 py-0.5 rounded ",
                              PHASE_COLORS.find((x) => x.value === phase.color)!
                                .txtClass,
                            )}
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
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      onClick={() => {
                        setEditingPhase(phase.id);
                        form.reset({
                          name: phase.name,
                          description: phase.description ?? "",
                          color: phase.color,
                          start: toDateInputValue(phase.start),
                          end: toDateInputValue(phase.end),
                        });
                        setOpen(true);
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
                              deletePhase({ phaseId: phase.id }).then(() => {
                                refetchPhases();
                              });
                            }}
                          >
                            Continue
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                    <CaretRightIcon
                      size={14}
                      className="text-muted-foreground/40 group-hover:text-muted-foreground shrink-0 mt-1.5 transition-colors"
                    />
                  </div>
                );
              })}
              {phases.total === 0 && (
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
                    <div
                      className="flex-1 min-w-0"
                      onClick={() => {
                        navigate(
                          `/projects/${Number(id)}/phases/${task.phaseId}`,
                        );
                      }}
                    >
                      <p className="text-sm font-medium truncate hover:underline hover:cursor-pointer">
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
