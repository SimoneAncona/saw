import { SidebarTrigger } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

interface PageLayoutProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function PageLayout({ title, description, actions, children, className }: PageLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-10 flex items-center gap-3 px-6 py-4 border-b bg-background/80 backdrop-blur-sm">
        <SidebarTrigger className="-ml-1" />
        <div className="flex-1 min-w-0">
          <h1 className="font-mono font-bold text-lg tracking-tight truncate">{title}</h1>
          {description && (
            <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </header>
      <div className={cn("flex-1 p-6", className)}>{children}</div>
    </div>
  );
}
