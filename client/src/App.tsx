import { Routes, Route, BrowserRouter, useLocation } from "react-router-dom";
import DashboardPage from "@/pages/DashboardPage";
import ProjectsPage from "@/pages/ProjectsPage";
import DocumentsPage from "@/pages/DocumentsPage";
import ProjectDetailPage from "@/pages/projects/ProjectDetailPage";
import PhaseDetailPage from "@/pages/projects/PhaseDetailPage";
import { ThemeProvider } from "@/components/theme-provider";
import LoginPage from "@/pages/LoginPage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { useEffect } from "react";
import { AuthProvider } from "@/hooks/use-auth";
import UsersPage from "@/pages/UsersPage";
import { Agent } from "@/components/assistant";

const queryClient = new QueryClient();

function App() {
  useEffect(() => {
    const events = [
      ["api:server-error", "An unexpected error occurred"],
      ["api:forbidden-error", "Forbidden access"],
      ["api:validation-error", "Invalid input"],
      ["api:duplicate-error", "Cannot insert duplicate data"],
      ["api:not-found-error", "Not found"],
    ];

    const handlers = events.map(([type, message]) => {
      const handler = (e: Event) => {
        if (e.defaultPrevented) return;
        queueMicrotask(() => {
          if (e.defaultPrevented) return;
          console.error(e);
          toast.error(message);
        });
      };
      addEventListener(type, handler);
      return [type, handler];
    });

    return () => {
      handlers.forEach(([type, handler]) =>
        removeEventListener(
          type as keyof WindowEventMap,
          handler as (e: Event) => void,
        ),
      );
    };
  }, []);
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeProvider>
          <AuthProvider>
            <Toaster />
            <Agent />
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:id" element={<ProjectDetailPage />} />
              <Route
                path="/projects/:id/phases/:phaseId"
                element={<PhaseDetailPage />}
              />
              <Route path="/documents" element={<DocumentsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/users" element={<UsersPage />} />
            </Routes>
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
