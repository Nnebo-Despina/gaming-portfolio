import { Link, useParams } from "react-router-dom";
import { toUrl } from "../api";
import { categoryLabel } from "../siteConfig";
import useFetch from "../hooks/useApi";
import { StateMessage, Tape } from "../components/Notebook";
import "../styles/ProjectDetails.css";

export default function ProjectDetails() {
  const { id, category } = useParams();
  const { data: project, loading, error } = useFetch(`/projects/${id}/`);
  const notFound = error?.status === 404;

  const links = project
    ? [
        ["Figma prototype", project.figmaLink, "pink"],
        ["Behance case study", project.behanceLink, "blue"],
        ["Visit live site", project.websiteLink, "green"],
      ].filter(([, href]) => href)
    : [];

  return (
    <>
      <div className="page-head detail-head">
        <Link to={`/projects/${project?.category ?? category}`} className="link-arrow back-link">← Back</Link>
      </div>

      {notFound ? (
        <div className="state-box">This project has moved or doesn’t exist.<small><Link to="/projects" className="link-arrow">See all projects</Link></small></div>
      ) : (
        <StateMessage loading={loading} error={error} empty={!project}>
          {project && (
            <article className="detail">
              <span className="mono detail-cat">{categoryLabel(project.category)}</span>
              <h1 className="detail-title">{project.name}</h1>
              <div className="detail-tags">
                {project.tags.map((t, i) => (
                  <span key={t} className={`sticker bg-${["yellow", "mint", "pink", "sky"][i % 4]}`}>{t}</span>
                ))}
              </div>

              <div className="detail-shot">
                <Tape />
                <img src={project.image} alt={`${project.name} preview`} decoding="async" />
              </div>

              {project.description && <p className="detail-desc">{project.description}</p>}

              {links.length > 0 && (
                <div className="detail-links">
                  {links.map(([label, href, tone]) => (
                    <a key={label} href={toUrl(href)} target="_blank" rel="noreferrer" className={`btn-line detail-link bg-${tone}`}>
                      {label} ↗
                    </a>
                  ))}
                </div>
              )}
            </article>
          )}
        </StateMessage>
      )}
    </>
  );
}
