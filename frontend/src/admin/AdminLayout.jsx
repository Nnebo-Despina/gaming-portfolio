import { useEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  BsBoxArrowRight, BsBoxArrowUpRight, BsBriefcaseFill, BsEnvelopeFill, BsFolderFill,
  BsGrid1X2Fill, BsMortarboardFill, BsQuestionCircleFill, BsShareFill,
} from "react-icons/bs";
import { useAdmin } from "./AdminAuth";

const NAV = [
  { to: "/admin", label: "Overview", icon: BsGrid1X2Fill, end: true },
  { to: "/admin/messages", label: "Messages", icon: BsEnvelopeFill, badge: true },
  { to: "/admin/projects", label: "Projects", icon: BsFolderFill },
  { to: "/admin/experience", label: "Experience", icon: BsBriefcaseFill },
  { to: "/admin/education", label: "Education", icon: BsMortarboardFill },
  { to: "/admin/faqs", label: "FAQ", icon: BsQuestionCircleFill },
  { to: "/admin/socials", label: "Social links", icon: BsShareFill },
];

export default function AdminLayout() {
  const { username, stats, refreshStats, logout } = useAdmin();
  const { pathname } = useLocation();

  useEffect(() => { refreshStats(); }, [refreshStats]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="adm-shell">
      <aside className="adm-side">
        <div className="adm-brand"><img src="/img/logo.svg" alt="" width="34" height="34" /><span>smartte<em>admin</em></span></div>
        <nav aria-label="Admin">
          {NAV.map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? "active" : "")}>
              <Icon aria-hidden="true" /> <span>{label}</span>
              {badge && stats?.unread > 0 && <b className="adm-count" aria-label={`${stats.unread} unread`}>{stats.unread}</b>}
            </NavLink>
          ))}
        </nav>
        <div className="adm-side-foot">
          <a href="/" target="_blank" rel="noreferrer"><BsBoxArrowUpRight aria-hidden="true" /> <span>View site</span></a>
          <button onClick={logout}><BsBoxArrowRight aria-hidden="true" /> <span>Sign out</span></button>
        </div>
      </aside>

      <main className="adm-main">
        <div className="adm-userbar"><span className="adm-avatar" aria-hidden="true">{(username || "D")[0].toUpperCase()}</span><span>{username}</span></div>
        <Outlet />
      </main>
    </div>
  );
}
