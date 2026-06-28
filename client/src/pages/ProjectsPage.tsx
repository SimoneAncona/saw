import { useState } from "react";
import { Link } from "react-router-dom";
import { PageLayout } from "@/components/PageLayout";
import { MOCK_PROJECTS } from "@/lib/mock";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Plus,
  MagnifyingGlass,
  FolderOpen,
  ArrowRight,
  PencilSimple,
  Trash,
} from "@phosphor-icons/react";
import type { ProjectResponse } from "@/api/orval/schemas/projectResponse.zod";

export default function ProjectsPage() {
  const [search, setSearch] = useState("");
  const projects = MOCK_PROJECTS.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageLayout
      title="Projects"
      description={`${MOCK_PROJECTS.length} projects`}
      actions={
        <Button size="sm" className="gap-2">
          <Plus size={14} weight="bold" />
          New Project
        </Button>
      }
    >
      <div className="space-y-4 max-w-4xl">
        {/* Search */}
        <div className="relative">
          <MagnifyingGlass
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 font-mono text-sm"
          />
        </div>

        {/* Projects list */}
        {projects.length === 0 ? (
          <div className="py-20 text-center">
            <FolderOpen size={40} className="mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground">No projects found</p>
          </div>
        ) : (
          <div className="space-y-2">
            {projects.map((project) => (
              <ProjectRow key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  );
}

function ProjectRow({ project }: { project: ProjectResponse }) {
  return (
    <div className="group flex items-center gap-4 p-4 rounded-lg border bg-card hover:border-foreground/20 transition-all">
      <div
        className="size-3 rounded-full shrink-0"
        style={{ backgroundColor: project.color }}
      />
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm">{project.name}</p>
        {project.description && (
          <p className="text-xs text-muted-foreground mt-0.5 truncate">
            {project.description}
          </p>
        )}
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button variant="ghost" size="icon" className="size-8">
          <PencilSimple size={14} />
        </Button>
        <Button variant="ghost" size="icon" className="size-8 text-destructive hover:text-destructive">
          <Trash size={14} />
        </Button>
        <Button variant="ghost" size="icon" className="size-8" asChild>
          <Link to={`/projects/${project.id}`}>
            <ArrowRight size={14} />
          </Link>
        </Button>
      </div>
    </div>
  );
}
