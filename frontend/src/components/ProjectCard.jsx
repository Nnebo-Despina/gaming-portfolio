import { Link } from "react-router-dom";
import { categoryLabel } from "../siteConfig";
import { Tape } from "./Notebook";
import "../styles/Projects.css";

const TAG_COLORS = ["yellow", "mint", "pink", "sky", "cream"];

export default function ProjectCard({ project, index = 0 }) {
  const tilt = [-1.2, 0.8, -0.5, 1.1][index % 4];
  return (
    <Link to={`/projects/${project.category}/${project.id}`} className="pcard" style={{ "--tilt": `${tilt}deg` }}>
      <Tape variant={index % 2 ? "blue" : ""} />
      <div className="pcard-img">
        <img src={project.image} alt={`${project.name} preview`} loading="lazy" decoding="async" />
      </div>
      <div className="pcard-body">
        <span className="mono pcard-cat">{categoryLabel(project.category)}</span>
        <h3>{project.name}</h3>
        <div className="pcard-tags">
          {project.tags.slice(0, 3).map((t, i) => (
            <span key={t} className={`sticker bg-${TAG_COLORS[i % TAG_COLORS.length]}`}>{t}</span>
          ))}
        </div>
      </div>
    </Link>
  );
}
