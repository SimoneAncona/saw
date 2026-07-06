import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  FolderOpenIcon,
  PencilSimpleIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  useCreateProjectApiProjectPost,
  useDeleteProjectApiProjectProjectIdDelete,
  useGetProjectsApiProjectGet,
  useUpdateProjectApiProjectProjectIdPut,
} from "@/api/orval/api";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
import { cn } from "@/lib/utils";
import { Color } from "@/api/orval/schemas";

const formSchema = z.object({
  name: z.string().min(1),
  description: z.string(),
  color: Color,
});

const PROJECT_COLORS = [
  { value: "blue", bgClass: "bg-blue-500 hover:bg-blue-600", label: "Blue" },
  {
    value: "green",
    bgClass: "bg-emerald-500 hover:bg-emerald-600",
    label: "Green",
  },
  {
    value: "purple",
    bgClass: "bg-purple-500 hover:bg-purple-600",
    label: "Purple",
  },
  {
    value: "orange",
    bgClass: "bg-amber-500 hover:bg-amber-600",
    label: "Orange",
  },
  { value: "rose", bgClass: "bg-rose-500 hover:bg-rose-600", label: "Rose" },
  {
    value: "neutral",
    bgClass: "bg-zinc-500 hover:bg-zinc-600",
    label: "Neutral",
  },
];

export default function ProjectsPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const { data: projects, refetch: refetchProjects } =
    useGetProjectsApiProjectGet();
  const { mutateAsync: createProject } = useCreateProjectApiProjectPost();
  const { mutateAsync: updateProject } =
    useUpdateProjectApiProjectProjectIdPut();
  const { mutateAsync: deleteProject } =
    useDeleteProjectApiProjectProjectIdDelete();
  const [editingProject, setEditingProject] = useState<null | number>(null);

  const defaultValues: z.infer<typeof formSchema> = {
    name: "",
    description: "",
    color: "blue",
  };
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues,
  });

  const handleCreateProject = (d: z.infer<typeof formSchema>) => {
    createProject({
      data: { name: d.name, description: d.description, color: d.color },
    }).then(() => {
      refetchProjects();
      setOpen(false);
    });
  };

  const handleEditProject = (d: z.infer<typeof formSchema>) => {
    updateProject({
      projectId: editingProject!,
      data: { name: d.name, description: d.description, color: d.color },
    }).then(() => {
      refetchProjects();
      setOpen(false);
    });
  };

  return (
    <PageLayout
      title="Projects"
      description={`${projects?.total || 0} projects`}
      actions={
        <Button
          size="sm"
          className="gap-2"
          onClick={() => {
            setOpen(true);
            form.reset(defaultValues);
            setEditingProject(null);
          }}
        >
          <PlusIcon size={14} weight="bold" />
          New Project
        </Button>
      }
    >
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingProject ? "Edit" : "New"} project</DialogTitle>
            <DialogDescription>Add a new project</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={form.handleSubmit(
              editingProject ? handleEditProject : handleCreateProject,
            )}
          >
            <FieldGroup>
              <Controller
                name="name"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="name">Name</FieldLabel>
                    <Input {...field} />
                  </Field>
                )}
              ></Controller>
              <Controller
                name="description"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="description">Description</FieldLabel>
                    <Input {...field} />
                  </Field>
                )}
              ></Controller>

              <Controller
                name="color"
                control={form.control}
                defaultValue="blue"
                render={({ field }) => (
                  <Field>
                    <FieldLabel>Project Color</FieldLabel>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-wrap gap-3 mt-2"
                    >
                      {PROJECT_COLORS.map((color) => (
                        <div key={color.value} className="flex items-center">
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
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {editingProject ? "Edit" : "Create"}
                </Button>
              </DialogFooter>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <div className="space-y-4">
        {/* Search */}
        <div className="relative">
          <MagnifyingGlassIcon
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9  text-sm"
          />
        </div>

        {/* Projects list */}
        {projects?.total === 0 ? (
          <div className="py-20 text-center">
            <FolderOpenIcon
              size={40}
              className="mx-auto text-muted-foreground/40 mb-3"
            />
            <p className="text-sm text-muted-foreground">No projects found</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {(projects?.data || []).map((project) => (
              <div className="group flex items-center gap-3 rounded-lg border bg-card p-3 hover:border-foreground/20 transition-all">
                <div
                  className={cn(
                    "size-3 rounded-full shrink-0",
                    PROJECT_COLORS.filter((c) => c.value == project.color)[0]
                      .bgClass,
                  )}
                />
                <div
                  className="flex-1 min-w-0"
                  onClick={() => {
                    navigate(`/projects/${project.id}`);
                  }}
                >
                  <p className="font-medium text-sm hover:underline hover:cursor-pointer">
                    {project.name}
                  </p>
                  {project.description && (
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                      {project.description}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    onClick={() => {
                      setEditingProject(project.id);
                      form.reset({
                        name: project.name,
                        description: project.description ?? "",
                        color: project.color,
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
                            deleteProject({ projectId: project.id }).then(
                              () => {
                                refetchProjects();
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
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  );
}
