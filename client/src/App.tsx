import { Routes, Route, BrowserRouter } from "react-router-dom";
import DashboardPage from "@/pages/DashboardPage";
import ProjectsPage from "@/pages/ProjectsPage";
import DocumentsPage from "@/pages/DocumentsPage";
import ProjectDetailPage from "@/pages/projects/ProjectDetailPage";
import PhaseDetailPage from "./pages/projects/PhaseDetailPage";
import { ThemeProvider } from "@/components/theme-provider";

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:id" element={<ProjectDetailPage />} />
          <Route
            path="/projects/:id/phases/:phaseId"
            element={<PhaseDetailPage />}
          />
          <Route path="/documents" element={<DocumentsPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
