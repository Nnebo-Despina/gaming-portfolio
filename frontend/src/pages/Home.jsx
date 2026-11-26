import { Link } from "react-router-dom";
import useProjects from "../hooks/useProjects";
import { Polaroid, Reveal, StateMessage, Tape } from "../components/Notebook";
import ScrollAnimation from "../components/ScrollAnimation";
import "../styles/Home.css";

const SKILLS = [
  ["Interaction Design", "yellow"], ["React", "green"], ["Prototyping", "mint"],
  ["Flutter", "blue"], ["Responsive Web", "cream"], 
  ["Backend", "yellow"], ["API Integration", "blue"], ["Database", "pink"],
  ["Python", "lilac"],
];
const TOOLS = [
  { name: "VS Code", img: "/img/VSCode.jfif", level: "97%" },
  { name: "Figma", img: "/img/Figma.jfif", level: "90%" },
  { name: "Sketch", img: "/img/Sketch.jfif", level: "40%" },
];
const CARD_THEMES = ["dark", "yellow", "blue", "mint"];

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }).toUpperCase();

function FeaturedWorks({ projects, loading, error }) {
  const flagged = projects.filter((p) => p.featured);
  const shown = (flagged.length ? flagged : projects).slice(0, 4);

  return (
    <section className="fw" aria-labelledby="fw-title">
      <div className="section-head">
        <span className="hand">explore my work!</span>
        <h2 id="fw-title" className="pixel section-title">Featured Works</h2>
      </div>

      <StateMessage loading={loading} error={error} empty={shown.length === 0} emptyText="Projects are coming soon ✎">
        <div className="fw-stack">
          {shown.map((p, i) => (
            <article key={p.id} className={`fw-card fw-card--${CARD_THEMES[i % CARD_THEMES.length]}`}>
              <span className="fw-tab mono">✦ Project {String(i + 1).padStart(2, "0")}</span>
              <div className="fw-text">
                <span className="mono fw-date">● {fmtDate(p.created)}</span>
                <h3 className="fw-name">{p.name.split(" - ")[0]}</h3>
                <p className="fw-desc">
                  {p.description || p.name.split(" - ")[1] || p.tags.join(" · ")}
                </p>
                <Link to={`/projects/${p.category}/${p.id}`} className="link-arrow">View project ↗</Link>
              </div>
              <div className="fw-shot">
                <Tape />
                <img src={p.image} alt={`${p.name} preview`} loading="lazy" decoding="async" />
              </div>
            </article>
          ))}
        </div>
        <div className="fw-more"><Link to="/projects" className="btn-line">See all projects →</Link></div>
      </StateMessage>
    </section>
  );
}

export default function Home() {
  const { projects, loading, error } = useProjects();

  return (
    <>
      {/* ---------------------------------------------------------- hero */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-stage">
          <span className="hand hero-intro">my name is</span>
          <div className="hero-namebox">
            <h1 id="hero-title" className="pixel hero-name">smartte</h1>
          </div>
          <span className="sticker bg-mint hero-s1" style={{ "--tilt": "-3deg" }}>Clean UI</span>
          <span className="sticker bg-cream hero-s2" style={{ "--tilt": "3deg" }}>Ships code</span>
          <span className="sticker sticker--note bg-yellow hero-s3" style={{ "--tilt": "-3deg" }}>Full Stack Dev</span>
          <span className="sticker sticker--note bg-mint hero-s4" style={{ "--tilt": "3deg" }}>Enugu, NG</span>
          <span className="hero-avatar hero-avatar--l"><img src="/img/smartte-2.jpg" alt="" /></span>
          <span className="hero-avatar hero-avatar--r"><img src="/img/smartte-1.jpg" alt="" /></span>
        </div>

        <p className="hero-status mono"><i /> Open to new work and good problems</p>

        <p className="hero-tagline">
          I design &amp; build interfaces
          <br />that get out of your way
          <svg className="hero-doodle" width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
            <circle cx="15" cy="15" r="13" fill="none" stroke="#22ad5d" strokeWidth="3" />
            <circle cx="15" cy="15" r="6" fill="#22ad5d" />
          </svg>
        </p>

        <Link to="/contact" className="btn-black"><span className="btn-ico">↗</span> Contact me</Link>
        <svg className="hero-arc" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 50 Q 500 -20 1000 50" fill="none" stroke="#9a9a92" strokeWidth="1.2" />
        </svg>
      </section>

      {/* ---------------------------------------------------------- about */}
      <Reveal as="section" className="about-sec" aria-labelledby="about-title">
        <span className="hand about-label">About Me!</span>
        <Polaroid src="/img/smartte-1.jpg" alt="smartte" caption="2026" tilt={-4} className="about-pic about-pic--l" />
        <Polaroid src="/img/mockup.png" alt="A mobile app design by smartte" caption="my latest design" tilt={3} tape="blue" className="about-pic about-pic--r" />
        <div className="about-copy">
          <h2 id="about-title" className="about-chip hand">What’s Up?</h2>
          <p className="hand about-text">
            I’m a UI/UX designer and full stack developer who gets a little too excited about making
            complicated things feel simple. I care about the small details, the edge cases everyone
            forgets, and shipping work that genuinely makes someone’s day easier.
          </p>
          <div className="skill-tags">
            {SKILLS.map(([label, color]) => (
              <span key={label} className={`tag bg-${color}`}>{label}</span>
            ))}
          </div>
          <Link to="/about-me" className="link-arrow">More about me →</Link>
        </div>
      </Reveal>

      {/* ---------------------------------------------------------- works */}
      <FeaturedWorks projects={projects} loading={loading} error={error} />

      {/* ---------------------------------------------------------- notes + tools */}
      <Reveal as="section" className="notes-sec" aria-label="Numbers and tools">
        <div className="notes">
          <div className="note bg-sky" style={{ "--tilt": "-2deg" }}><strong className="pixel">{new Date().getFullYear() - 2025}+</strong><span>years of experience</span></div>
          <div className="note bg-cream" style={{ "--tilt": "1.5deg" }}><strong className="pixel">{loading ? "…" : projects.length}</strong><span>projects completed</span></div>
          <div className="note bg-mint" style={{ "--tilt": "-1deg" }}><strong className="pixel">100%</strong><span>client satisfaction</span></div>
        </div>

        <div className="tools">
          <span className="hand tools-label">my toolbox</span>
          <ul>
            {TOOLS.map((t) => (
              <li key={t.name}>
                <img src={t.img} alt="" width="44" height="44" loading="lazy" />
                <span>{t.name}</span>
                <em className="hand">{t.level}</em>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>

      <ScrollAnimation />

      {/* ---------------------------------------------------------- cta */}
      <Reveal as="section" className="cta" aria-labelledby="cta-title">
        <svg className="cta-smile" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="46" fill="#f2c340" stroke="#151515" strokeWidth="3" />
          <circle cx="36" cy="40" r="5" fill="#151515" /><circle cx="64" cy="40" r="5" fill="#151515" />
          <path d="M28 58 Q50 82 72 58" fill="none" stroke="#151515" strokeWidth="5" strokeLinecap="round" />
        </svg>
        <h2 id="cta-title" className="pixel cta-title">Let’s talk</h2>
        <p className="cta-text">Got a project, a bad problem, or just want to say hi? Send me a note. I read every message.</p>
        <Link to="/contact" className="btn-black"><span className="btn-ico">↗</span> Contact me</Link>
      </Reveal>
    </>
  );
}
