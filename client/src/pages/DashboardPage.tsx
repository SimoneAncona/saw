import { Link } from "react-router-dom";
import { PageLayout } from "@/components/layout";
import {
  MOCK_PROJECTS,
  MOCK_TASKS,
  MOCK_DOCUMENTS,
  TASK_STATUS_LABEL,
  TASK_STATUS_COLOR,
  formatBytes,
  daysUntil,
} from "@/lib/mock";
import {
  ArrowRightIcon,
  ClockIcon,
  FileIcon,
  FolderOpenIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const recentProjects = MOCK_PROJECTS.slice(0, 4);
  const expiringTasks = MOCK_TASKS.filter((t) => t.status !== 2)
    .sort((a, b) => new Date(a.end).getTime() - new Date(b.end).getTime())
    .slice(0, 5);
  const recentDocuments = MOCK_DOCUMENTS.slice(0, 4);

  return (
    <PageLayout title="Dashboard" description="Welcome back">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Projects */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <FolderOpenIcon size={16} className="text-muted-foreground" />
              Recent Projects
            </h2>
            <Link
              to="/projects"
              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
            >
              View all <ArrowRightIcon size={12} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recentProjects.map((project) => (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                className="group block p-4 rounded-lg border bg-card hover:border-foreground/20 hover:shadow-sm transition-all"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="mt-0.5 size-3 rounded-full shrink-0"
                    style={{ backgroundColor: project.color }}
                  />
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate group-hover:text-foreground transition-colors">
                      {project.name}
                    </p>
                    {project.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {project.description}
                      </p>
                    )}
                    {project.updatedAt && (
                      <p className="text-xs text-muted-foreground/60 mt-2">
                        Updated{" "}
                        {new Date(project.updatedAt).toLocaleDateString(
                          "en-GB",
                          {
                            day: "numeric",
                            month: "short",
                          },
                        )}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Expiring Tasks */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <ClockIcon size={16} className="text-muted-foreground" />
              Expiring Tasks
            </h2>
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
                      <div className="flex items-center gap-2 mt-1">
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
                      </div>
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
          </div>

          {/* Recent Documents */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold flex items-center gap-2">
                <FileIcon size={16} className="text-muted-foreground" />
                Recent Documents
              </h2>
              <Link
                to="/documents"
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
              >
                View all <ArrowRightIcon size={12} />
              </Link>
            </div>
            <div className="space-y-2">
              {recentDocuments.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center gap-3 p-3 rounded-lg border bg-card"
                >
                  <div className="size-8 rounded border bg-muted flex items-center justify-center shrink-0">
                    <FileIcon size={14} className="text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {doc.filename}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatBytes(doc.size)}
                      {doc.project && <span> · {doc.project.name}</span>}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
