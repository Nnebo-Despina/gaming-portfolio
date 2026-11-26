import { Link, Navigate, useParams } from "react-router-dom";
import { CATEGORIES } from "../siteConfig";
import useProjects from "../hooks/useProjects";
import ProjectCard from "../components/ProjectCard";
import { StateMessage } from "../components/Notebook";
import "../styles/Projects.css";

export default function ProjectCategory() {
  const { category } = useParams();
  const meta = CATEGORIES.find((c) => c.slug === category);
  const { projects, loading, error } = useProjects(meta ? category : undefined);
  if (!meta) return <Navigate to="/projects" replace />;

  return (
    <>
      <header className="page-head">
        <Link to="/projects" className="link-arrow back-link">← All projects</Link>
        <h1 className="page-title cat-title">{meta.label}</h1>
        <p className="page-lede">{meta.blurb}</p>
      </header>
      <StateMessage loading={loading} error={error} empty={projects.length === 0} emptyText="Nothing in this folder yet ✎">
        <div className="pgrid">
          {projects.map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}
        </div>
      </StateMessage>
    </>
  );
}
