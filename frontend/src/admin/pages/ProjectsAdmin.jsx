import { useEffect, useRef, useState } from "react";
import { BsFolderFill, BsImage, BsPencilFill, BsPlusLg, BsStarFill, BsTrash3Fill } from "react-icons/bs";
import { describeError } from "../../api";
import { CATEGORIES, categoryLabel } from "../../siteConfig";
import useProjects from "../../hooks/useProjects";
import { useAdmin } from "../AdminAuth";
import { ConfirmDialog, Empty, Modal, Spinner, useToast } from "../ui";

const MAX_MB = 8;
const BLANK = { name: "", description: "", category: "web-dev", tags: "", figma_link: "", behance_link: "", website_link: "", featured: false };

function ProjectForm({ project, onSave, onClose }) {
  const editing = Boolean(project?.id);
  const [v, setV] = useState(
    editing
      ? { name: project.name, description: project.description, category: project.category, tags: project.tags.join(", "),
          figma_link: project.figmaLink, behance_link: project.behanceLink, website_link: project.websiteLink, featured: project.featured }
      : BLANK,
  );
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(editing ? project.image : "");
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState("");
  const [busy, setBusy] = useState(false);
  const objectUrl = useRef("");

  useEffect(() => () => { if (objectUrl.current) URL.revokeObjectURL(objectUrl.current); }, []);

  const set = (k) => (e) => {
    setV((s) => ({ ...s, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  function pickFile(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) return setErrors((er) => ({ ...er, image: "Please choose an image file." }));
    if (f.size > MAX_MB * 1024 * 1024) return setErrors((er) => ({ ...er, image: `That image is over ${MAX_MB}MB.` }));
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = URL.createObjectURL(f);
    setFile(f);
    setPreview(objectUrl.current);
    setErrors((er) => ({ ...er, image: undefined }));
  }

  async function submit(e) {
    e.preventDefault();
    const found = {};
    if (!v.name.trim()) found.name = "Give the project a name.";
    if (!editing && !file) found.image = "Add a cover image.";
    setErrors(found);
    if (Object.keys(found).length) return;

    const body = new FormData();
    Object.entries(v).forEach(([k, val]) => body.append(k, typeof val === "boolean" ? String(val) : String(val).trim()));
    if (file) body.append("image", file);

    setBusy(true);
    setBanner("");
    try {
      await onSave(body);
    } catch (err) {
      const d = err.data && typeof err.data === "object" ? err.data : null;
      if (d && Object.keys(d).some((k) => k in BLANK || k === "image")) {
        const fe = {};
        Object.entries(d).forEach(([k, m]) => { fe[k] = [].concat(m).join(" "); });
        setErrors(fe);
      } else setBanner(describeError(err));
      setBusy(false);
    }
  }

  return (
    <Modal title={editing ? "Edit project" : "Add project"} onClose={onClose} wide>
      <form onSubmit={submit} noValidate>
        <div className="adm-modal-body adm-form-grid">
          {banner && <p className="adm-banner error" role="alert">{banner}</p>}

          <div className={`adm-field ${errors.image ? "bad" : ""}`}>
            <label htmlFor="p-image">Cover image{!editing && <b> *</b>}</label>
            <label className="adm-drop" htmlFor="p-image">
              {preview ? <img src={preview} alt="Cover preview" /> : <span><BsImage size={26} /> Click to choose an image</span>}
            </label>
            <input id="p-image" type="file" accept="image/*" onChange={pickFile} className="adm-file" />
            <small className="adm-help">{editing ? "Leave it as it is to keep the current image. " : ""}JPG, PNG or WebP, up to {MAX_MB}MB.</small>
            {errors.image && <small className="adm-error" role="alert">{errors.image}</small>}
          </div>

          <div className={`adm-field ${errors.name ? "bad" : ""}`}>
            <label htmlFor="p-name">Name <b>*</b></label>
            <input id="p-name" value={v.name} onChange={set("name")} placeholder="TrustMed - Mobile App For Health Care" />
            {errors.name && <small className="adm-error" role="alert">{errors.name}</small>}
          </div>

          <div className="adm-field half">
            <label htmlFor="p-cat">Category</label>
            <select id="p-cat" value={v.category} onChange={set("category")}>
              {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
            </select>
          </div>
          <div className="adm-field half">
            <label htmlFor="p-tags">Tags</label>
            <input id="p-tags" value={v.tags} onChange={set("tags")} placeholder="UI/UX, App Design, Health Care" />
            <small className="adm-help">Separate with commas.</small>
          </div>

          <div className="adm-field">
            <label htmlFor="p-desc">Description</label>
            <textarea id="p-desc" rows="4" value={v.description} onChange={set("description")} placeholder="What was the problem, and what did you do?" />
          </div>

          <div className="adm-field third"><label htmlFor="p-figma">Figma link</label><input id="p-figma" value={v.figma_link} onChange={set("figma_link")} placeholder="figma.com/proto/…" /></div>
          <div className="adm-field third"><label htmlFor="p-behance">Behance link</label><input id="p-behance" value={v.behance_link} onChange={set("behance_link")} placeholder="behance.net/gallery/…" /></div>
          <div className="adm-field third"><label htmlFor="p-site">Live website</label><input id="p-site" value={v.website_link} onChange={set("website_link")} placeholder="my-project.vercel.app" /></div>

          <div className="adm-field check">
            <label className="adm-check">
              <input type="checkbox" checked={v.featured} onChange={set("featured")} />
              <span>Feature on the home page</span>
            </label>
            <small className="adm-help">Featured projects appear in “Featured Works” (the 4 newest are shown).</small>
          </div>
        </div>
        <footer className="adm-modal-foot">
          <button type="button" className="adm-btn soft" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" className="adm-btn primary" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Add project"}</button>
        </footer>
      </form>
    </Modal>
  );
}

export default function ProjectsAdmin() {
  const { api, refreshStats } = useAdmin();
  const toast = useToast();
  const { projects, loading, error, reload } = useProjects();
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const shown = filter === "all" ? projects : projects.filter((p) => p.category === filter);

  async function save(body) {
    const isEdit = Boolean(editing.id);
    await api(`/projects/${isEdit ? `${editing.id}/` : ""}`, { method: isEdit ? "PATCH" : "POST", body });
    toast(isEdit ? "Project updated" : "Project added");
    setEditing(null);
    reload();
    refreshStats();
  }

  async function remove() {
    setBusy(true);
    try {
      await api(`/projects/${deleting.id}/`, { method: "DELETE" });
      toast("Project deleted");
      setDeleting(null);
      reload();
      refreshStats();
    } catch (err) { toast(describeError(err), "error"); }
    setBusy(false);
  }

  async function toggleFeatured(p) {
    const body = new FormData();
    body.append("featured", String(!p.featured));
    try {
      await api(`/projects/${p.id}/`, { method: "PATCH", body });
      reload();
      refreshStats();
    } catch (err) { toast(describeError(err), "error"); }
  }

  return (
    <section className="adm-page">
      <header className="adm-page-head">
        <div><h1>Projects</h1><p className="adm-muted">Your portfolio work. Changes appear on the site straight away.</p></div>
        <button className="adm-btn primary" onClick={() => setEditing({})}><BsPlusLg /> Add project</button>
      </header>

      <div className="adm-chips" role="tablist" aria-label="Filter by category">
        {[["all", "All"], ...CATEGORIES.map((c) => [c.slug, c.label])].map(([slug, label]) => (
          <button key={slug} role="tab" aria-selected={filter === slug} className={filter === slug ? "on" : ""} onClick={() => setFilter(slug)}>
            {label} <em>{slug === "all" ? projects.length : projects.filter((p) => p.category === slug).length}</em>
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : error ? (
        <div className="adm-banner error">Couldn’t load projects. <button className="adm-link" onClick={reload}>Try again</button></div>
      ) : shown.length === 0 ? (
        <Empty icon={<BsFolderFill size={34} />} title="No projects here yet" text="Upload a cover image and add your first one."
          action={<button className="adm-btn primary" onClick={() => setEditing({})}><BsPlusLg /> Add project</button>} />
      ) : (
        <div className="adm-pgrid">
          {shown.map((p) => (
            <article key={p.id} className="adm-pcard">
              <div className="adm-pcard-img"><img src={p.image} alt="" loading="lazy" /></div>
              <div className="adm-pcard-body">
                <span className="adm-badge">{categoryLabel(p.category)}</span>
                <h3>{p.name}</h3>
                <p className="adm-muted">{p.tags.join(" · ") || "No tags"}</p>
              </div>
              <div className="adm-pcard-foot">
                <button className={`adm-star ${p.featured ? "on" : ""}`} onClick={() => toggleFeatured(p)} aria-pressed={p.featured}
                  title={p.featured ? "Featured on home page" : "Not featured"}>
                  <BsStarFill /> {p.featured ? "Featured" : "Feature"}
                </button>
                <div className="adm-actions">
                  <button className="adm-icon-btn" onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`}><BsPencilFill /></button>
                  <button className="adm-icon-btn danger" onClick={() => setDeleting(p)} aria-label={`Delete ${p.name}`}><BsTrash3Fill /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && <ProjectForm project={editing.id ? editing : null} onSave={save} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog title="Delete this project?" message={`“${deleting.name}” and its image will be removed from your site. This can’t be undone.`}
          busy={busy} onConfirm={remove} onCancel={() => setDeleting(null)} />
      )}
    </section>
  );
}
