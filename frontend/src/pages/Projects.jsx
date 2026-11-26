import { Link } from "react-router-dom";
import { CATEGORIES } from "../siteConfig";
import useProjects from "../hooks/useProjects";
import ProjectCard from "../components/ProjectCard";
import { StateMessage, Tape } from "../components/Notebook";
import "../styles/Projects.css";

export default function Projects() {
  const { projects, loading, error } = useProjects();

  return (
    <>
      <header className="page-head">
        <span className="hand">explore my work!</span>
        <h1 className="page-title">Projects</h1>
        <p className="page-lede">A selection of recent design and development work, from mobile interfaces to full website builds. Each one focuses on usability, clean visuals and solving a real need.</p>
      </header>

      <div className="folders">
        {CATEGORIES.map((c, i) => {
          const inCat = projects.filter((p) => p.category === c.slug);
          return (
            <Link key={c.slug} to={c.slug} className={`folder bg-${c.color}`} style={{ "--tilt": `${[-1.5, 1, -0.6][i]}deg` }}>
              <span className="mono folder-count">{loading ? "…" : `${inCat.length} ${inCat.length === 1 ? "project" : "projects"}`}</span>
              <h2>{c.label}</h2>
              <p>{c.blurb}</p>
              <div className="folder-shot">
                <Tape variant="blue" />
                {inCat[0] ? <img src={inCat[0].image} alt="" loading="lazy" decoding="async" /> : <span className="hand">soon ✎</span>}
              </div>
              <span className="link-arrow">Open folder →</span>
            </Link>
          );
        })}
      </div>

      <section className="all-work" aria-labelledby="all-title">
        <h2 id="all-title" className="pixel all-title">Everything</h2>
        <StateMessage loading={loading} error={error} empty={projects.length === 0} emptyText="Projects are coming soon ✎">
          <div className="pgrid">
            {projects.map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}
          </div>
        </StateMessage>
      </section>
    </>
  );
}
