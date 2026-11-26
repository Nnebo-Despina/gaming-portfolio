import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import RootLayout from "./layouts/RootLayout";
import Home from "./pages/Home";
import AboutMe from "./pages/AboutMe";
import Services from "./pages/Services";
import Projects from "./pages/Projects";
import ProjectCategory from "./pages/ProjectCategory";
import ProjectDetails from "./pages/ProjectDetails";
import ContactMe from "./pages/ContactMe";
import NotFound from "./pages/NotFound";

// The admin dashboard is loaded only when someone opens /admin,
// so it never slows down the public site.
const AdminApp = lazy(() => import("./admin/AdminApp"));

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: "about-me", element: <AboutMe /> },
      { path: "services", element: <Services /> },
      { path: "projects", element: <Projects /> },
      { path: "projects/:category", element: <ProjectCategory /> },
      { path: "projects/:category/:id", element: <ProjectDetails /> },
      { path: "contact", element: <ContactMe /> },
      { path: "*", element: <NotFound /> },
    ],
  },
  {
    path: "/admin/*",
    element: (
      <Suspense fallback={<p style={{ padding: 40, fontFamily: "sans-serif" }}>Loading dashboard…</p>}>
        <AdminApp />
      </Suspense>
    ),
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
