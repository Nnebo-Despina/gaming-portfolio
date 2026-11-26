import { useEffect } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider, useAdmin } from "./AdminAuth";
import { ToastProvider } from "./ui";
import AdminLayout from "./AdminLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Messages from "./pages/Messages";
import ProjectsAdmin from "./pages/ProjectsAdmin";
import { EducationPage, ExperiencePage, Faqs, Socials } from "./pages/ContentPages";
import "./admin.css";

function RequireAuth() {
  const { isAuthed, checking } = useAdmin();
  const location = useLocation();
  if (checking) return <div className="adm-state" style={{ minHeight: "100vh" }}>Checking your session…</div>;
  if (!isAuthed) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

export default function AdminApp() {
  // Keep the dashboard out of search engines.
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex,nofollow";
    document.head.appendChild(meta);
    const previous = document.title;
    document.title = "Admin | smartte";
    document.body.classList.add("adm-body");
    return () => { meta.remove(); document.title = previous; document.body.classList.remove("adm-body"); };
  }, []);

  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route path="login" element={<Login />} />
          <Route element={<RequireAuth />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="messages" element={<Messages />} />
              <Route path="projects" element={<ProjectsAdmin />} />
              <Route path="experience" element={<ExperiencePage />} />
              <Route path="education" element={<EducationPage />} />
              <Route path="faqs" element={<Faqs />} />
              <Route path="socials" element={<Socials />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
