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
import { useGetProjectsApiProjectGet } from "@/api/orval/api";

const formSchema = z.object({
  name: z.string(),
  description: z.string(),
});

export default function ProjectsPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const { data: projects } = useGetProjectsApiProjectGet();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const handleCreateProject = () => {};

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
            <DialogTitle>New project</DialogTitle>
            <DialogDescription>Add a new project</DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(handleCreateProject)}>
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
            </FieldGroup>
            <div className="mt-4">
              <DialogFooter>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setOpen(false)}
                >
                  Annulla
                </Button>
                <Button type="submit">Crea</Button>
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
                  className="size-3 rounded-full shrink-0"
                  style={{ backgroundColor: project.color }}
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
                      setOpen(true);
                    }}
                  >
                    <PencilSimpleIcon size={14} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-destructive hover:text-destructive"
                  >
                    <TrashIcon size={14} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  );
}
