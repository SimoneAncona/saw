import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Routes, Route, BrowserRouter } from "react-router-dom";
import DashboardPage from "@/pages/DashboardPage";
import ProjectsPage from "@/pages/ProjectsPage";
import DocumentsPage from "@/pages/DocumentsPage";
import ProjectDetailPage from "@/pages/projects/ProjectDetailPage";
import { TooltipProvider } from "@/components/ui/tooltip";

function App() {
  return (
    <BrowserRouter>
      <TooltipProvider>
        <SidebarProvider>
          <main className="flex-1 min-h-screen overflow-auto">
            <AppSidebar />
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:id" element={<ProjectDetailPage />} />
              <Route path="/documents" element={<DocumentsPage />} />
            </Routes>
          </main>
        </SidebarProvider>
      </TooltipProvider>
    </BrowserRouter>
  );
}

export default App;
