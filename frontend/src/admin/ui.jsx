import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { BsCheckCircleFill, BsExclamationCircleFill, BsX } from "react-icons/bs";

/* ------------------------------------------------------------ toasts */
const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((message, tone = "ok") => {
    const id = Date.now() + Math.random();
    setItems((list) => [...list, { id, message, tone }]);
    setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 3800);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="adm-toasts" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`adm-toast ${t.tone}`}>
            {t.tone === "ok" ? <BsCheckCircleFill /> : <BsExclamationCircleFill />} {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/* ------------------------------------------------------------ modal */
export function Modal({ title, onClose, children, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previous?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="adm-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`adm-modal ${wide ? "wide" : ""}`} role="dialog" aria-modal="true" aria-label={title} ref={ref} tabIndex={-1}>
        <header>
          <h2>{title}</h2>
          <button className="adm-icon-btn" onClick={onClose} aria-label="Close"><BsX size={22} /></button>
        </header>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({ title, message, confirmLabel = "Delete", busy, onConfirm, onCancel }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <div className="adm-modal-body"><p className="adm-muted">{message}</p></div>
      <footer className="adm-modal-foot">
        <button className="adm-btn soft" onClick={onCancel} disabled={busy}>Cancel</button>
        <button className="adm-btn danger" onClick={onConfirm} disabled={busy}>{busy ? "Deleting…" : confirmLabel}</button>
      </footer>
    </Modal>
  );
}

/* ------------------------------------------------------------ form field */
export function Field({ field, value, error, onChange }) {
  const id = `f-${field.name}`;
  const common = { id, name: field.name, "aria-invalid": Boolean(error) };

  let control;
  if (field.type === "textarea") {
    control = <textarea {...common} rows={field.rows || 4} value={value ?? ""} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />;
  } else if (field.type === "select") {
    control = (
      <select {...common} value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
        {field.placeholder && <option value="" disabled>{field.placeholder}</option>}
        {field.options.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
      </select>
    );
  } else if (field.type === "checkbox") {
    return (
      <div className={`adm-field check ${field.half ? "half" : ""}`}>
        <label className="adm-check">
          <input type="checkbox" id={id} checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
          <span>{field.label}</span>
        </label>
        {field.help && <small className="adm-help">{field.help}</small>}
        {error && <small className="adm-error">{error}</small>}
      </div>
    );
  } else {
    control = <input {...common} type={field.type || "text"} value={value ?? ""} placeholder={field.placeholder} min={field.min} onChange={(e) => onChange(e.target.value)} />;
  }

  return (
    <div className={`adm-field ${field.half ? "half" : ""} ${error ? "bad" : ""}`}>
      <label htmlFor={id}>{field.label}{field.required && <b> *</b>}</label>
      {control}
      {field.help && !error && <small className="adm-help">{field.help}</small>}
      {error && <small className="adm-error" role="alert">{error}</small>}
    </div>
  );
}

export const Spinner = () => <div className="adm-state" role="status">Loading…</div>;

export function Empty({ icon, title, text, action }) {
  return (
    <div className="adm-empty">
      {icon}
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

/** "2026-11-12T10:30:00Z" -> "12 Nov, 10:30" */
export const fmtWhen = (iso) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
