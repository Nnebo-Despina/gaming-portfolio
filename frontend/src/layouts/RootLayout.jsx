import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { SiteDataProvider } from "../context/SiteData";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function RootLayout() {
  return (
    <SiteDataProvider>
      <ScrollToTop />
      <div className="sheet">
        <NavBar />
        <main className="sheet-main">
          <Outlet />
        </main>
        <Footer />
      </div>
    </SiteDataProvider>
  );
}
