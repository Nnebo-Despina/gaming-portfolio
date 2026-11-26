import { Link } from "react-router-dom";
import { SITE } from "../siteConfig";
import { useSocials } from "../context/SiteData";
import SocialIcon from "./SocialIcon";
import "../styles/Footer.css";

export default function Footer() {
  const { socials } = useSocials();
  return (
    <>
      <footer className="footer">
        <div className="footer-main">
          <div className="footer-intro">
            <p className="footer-title pixel">Let’s <span>connect</span></p>
            <p>I turn ideas into clean, modern interfaces that feel smooth, intuitive and a little bit delightful.</p>
            <Link to="/contact" className="btn-black"><span className="btn-ico">↗</span> Contact me</Link>
          </div>

          <div className="footer-col">
            <p className="mono">Navigate</p>
            <Link to="/">Home</Link>
            <Link to="/about-me">About</Link>
            <Link to="/projects">Projects</Link>
            <Link to="/services">Services &amp; FAQ</Link>
            <Link to="/contact">Contact</Link>
          </div>

          <div className="footer-col">
            <p className="mono">Say hi</p>
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            <a href={`tel:+${SITE.whatsapp}`}>{SITE.phone}</a>
            <span>{SITE.location}</span>
          </div>

          {socials.length > 0 && (
            <div className="footer-col">
              <p className="mono">Find me</p>
              {socials.map((s) => (
                <a key={s.id} href={s.url} target="_blank" rel="noreferrer" className="footer-social">
                  <SocialIcon platform={s.platform} size={14} /> {s.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </footer>
      <p className="footer-end mono">© {new Date().getFullYear()} {SITE.name} · Made with care</p>
    </>
  );
}
