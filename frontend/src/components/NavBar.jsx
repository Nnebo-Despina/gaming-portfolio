import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { BsDiamondFill, BsGrid1X2Fill, BsHeartFill, BsList, BsPersonFill, BsStarFill, BsX } from "react-icons/bs";
import { useSocials } from "../context/SiteData";
import SocialIcon from "./SocialIcon";
import "../styles/NavBar.css";

const TABS = [
  { to: "/", label: "Home", icon: BsStarFill, end: true },
  { to: "/about-me", label: "About", icon: BsPersonFill },
  { to: "/projects", label: "Projects", icon: BsGrid1X2Fill },
  { to: "/services", label: "Services", icon: BsDiamondFill },
];
const DOT_COLORS = ["yellow", "pink", "green"];

export default function NavBar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { socials } = useSocials();
  const dots = socials.filter((s) => s.platform !== "email").slice(0, 3);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="topbar">
      <Link to="/" className="topbar-logo" aria-label="smartte, home">
        <img src="/img/logo.svg" alt="" width="26" height="26" />
      </Link>

      <nav className={`topbar-tabs ${open ? "open" : ""}`} aria-label="Main">
        {TABS.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `topbar-tab ${isActive ? "active" : ""}`}>
            <Icon size={11} aria-hidden="true" /> {label}
          </NavLink>
        ))}
        <Link to="/contact" className="topbar-contact topbar-contact--mobile"><BsHeartFill size={11} /> Contact</Link>
      </nav>

      <div className="topbar-right">
        <div className="topbar-dots">
          {dots.map((s, i) => (
            <a key={s.id} href={s.url} target="_blank" rel="noreferrer" aria-label={s.platform} className={`dot bg-${DOT_COLORS[i]}`}>
              <SocialIcon platform={s.platform} size={12} />
            </a>
          ))}
        </div>
        <Link to="/contact" className="topbar-contact"><BsHeartFill size={11} aria-hidden="true" /> Contact</Link>
        <button className="topbar-burger" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Menu">
          {open ? <BsX size={24} /> : <BsList size={24} />}
        </button>
      </div>
    </header>
  );
}
