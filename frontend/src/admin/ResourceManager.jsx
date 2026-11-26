import { useMemo, useState } from "react";
import { BsPencilFill, BsPlusLg, BsTrash3Fill } from "react-icons/bs";
import { describeError } from "../api";
import useFetch from "../hooks/useApi";
import { useAdmin } from "./AdminAuth";
import { ConfirmDialog, Empty, Field, Modal, Spinner, useToast } from "./ui";

/** Turn form values into what the API wants: blanks -> null for optional numbers/dates, strings -> numbers. */
function toPayload(values, fields) {
  const out = {};
  for (const f of fields) {
    let v = values[f.name];
    if (f.type === "number") v = v === "" || v == null ? (f.nullable ? null : 0) : Number(v);
    else if (f.type === "date" && f.nullable && !v) v = null;
    else if (f.type === "checkbox") v = Boolean(v);
    else if (typeof v === "string") v = v.trim();
    out[f.name] = v;
  }
  return out;
}

function RecordForm({ title, fields, initial, onSave, onClose }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState("");
  const [busy, setBusy] = useState(false);

  const setField = (name) => (v) => {
    setValues((s) => ({ ...s, [name]: v }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  async function submit(e) {
    e.preventDefault();
    const missing = {};
    fields.forEach((f) => {
      const v = values[f.name];
      if (f.required && (v === "" || v == null)) missing[f.name] = "This field is required.";
    });
    setErrors(missing);
    if (Object.keys(missing).length) return;

    setBusy(true);
    setBanner("");
    try {
      await onSave(toPayload(values, fields));
    } catch (err) {
      const data = err.data && typeof err.data === "object" ? err.data : null;
      const fieldErrors = {};
      if (data) Object.entries(data).forEach(([k, msgs]) => { if (fields.some((f) => f.name === k)) fieldErrors[k] = [].concat(msgs).join(" "); });
      setErrors(fieldErrors);
      if (!Object.keys(fieldErrors).length) setBanner(describeError(err));
      setBusy(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="adm-modal-body adm-form-grid">
          {banner && <p className="adm-banner error" role="alert">{banner}</p>}
          {fields.map((f) => <Field key={f.name} field={f} value={values[f.name]} error={errors[f.name]} onChange={setField(f.name)} />)}
        </div>
        <footer className="adm-modal-foot">
          <button type="button" className="adm-btn soft" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" className="adm-btn primary" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
        </footer>
      </form>
    </Modal>
  );
}

/**
 * One reusable screen for "a list of things I can add, edit and delete".
 * FAQ, social links, experience and education are all just a config for this.
 */
export default function ResourceManager({ title, subtitle, endpoint, noun, icon, fields, columns, blank, describe }) {
  const { token, api, refreshStats } = useAdmin();
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(endpoint, { token, initial: [] });
  const [editing, setEditing] = useState(null);   // null | {} (new) | record
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const rows = data ?? [];

  const initial = useMemo(() => {
    if (!editing) return null;
    const base = { ...blank, ...editing };
    fields.forEach((f) => { if (base[f.name] == null) base[f.name] = f.type === "checkbox" ? false : ""; });
    return base;
  }, [editing, blank, fields]);

  async function save(payload) {
    const isEdit = Boolean(editing.id);
    await api(`${endpoint}${isEdit ? `${editing.id}/` : ""}`, { method: isEdit ? "PATCH" : "POST", body: payload });
    toast(isEdit ? `${noun} updated` : `${noun} added`);
    setEditing(null);
    reload();
    refreshStats();
  }

  async function remove() {
    setBusy(true);
    try {
      await api(`${endpoint}${deleting.id}/`, { method: "DELETE" });
      toast(`${noun} deleted`);
      setDeleting(null);
      reload();
      refreshStats();
    } catch (err) {
      toast(describeError(err), "error");
    }
    setBusy(false);
  }

  return (
    <section className="adm-page">
      <header className="adm-page-head">
        <div>
          <h1>{title}</h1>
          <p className="adm-muted">{subtitle}</p>
        </div>
        <button className="adm-btn primary" onClick={() => setEditing({})}><BsPlusLg /> Add {noun.toLowerCase()}</button>
      </header>

      {loading ? <Spinner /> : error ? (
        <div className="adm-banner error">Couldn’t load this list. <button className="adm-link" onClick={reload}>Try again</button></div>
      ) : rows.length === 0 ? (
        <Empty icon={icon} title={`No ${noun.toLowerCase()} yet`} text="Add your first one. It shows up on your site straight away."
          action={<button className="adm-btn primary" onClick={() => setEditing({})}><BsPlusLg /> Add {noun.toLowerCase()}</button>} />
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>{columns.map((c) => <th key={c.label}>{c.label}</th>)}<th aria-label="Actions" /></tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  {columns.map((c) => <td key={c.label} data-label={c.label} className={c.className}>{c.render(row)}</td>)}
                  <td className="adm-actions">
                    <button className="adm-icon-btn" onClick={() => setEditing(row)} aria-label={`Edit ${describe(row)}`}><BsPencilFill /></button>
                    <button className="adm-icon-btn danger" onClick={() => setDeleting(row)} aria-label={`Delete ${describe(row)}`}><BsTrash3Fill /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <RecordForm title={editing.id ? `Edit ${noun.toLowerCase()}` : `Add ${noun.toLowerCase()}`} fields={fields}
          initial={initial} onSave={save} onClose={() => setEditing(null)} />
      )}
      {deleting && (
        <ConfirmDialog title={`Delete this ${noun.toLowerCase()}?`} message={`“${describe(deleting)}” will be removed from your site. This can’t be undone.`}
          busy={busy} onConfirm={remove} onCancel={() => setDeleting(null)} />
      )}
    </section>
  );
}
