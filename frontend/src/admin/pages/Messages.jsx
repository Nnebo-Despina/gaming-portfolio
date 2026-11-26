import { useEffect, useMemo, useState } from "react";
import { BsArrowLeft, BsEnvelopeFill, BsEnvelopeOpenFill, BsInbox, BsTrash3Fill, BsWhatsapp } from "react-icons/bs";
import { describeError } from "../../api";
import useFetch from "../../hooks/useApi";
import { useAdmin } from "../AdminAuth";
import { ConfirmDialog, Empty, Spinner, fmtWhen, useToast } from "../ui";

const digits = (s = "") => s.replace(/[^\d]/g, "");

export default function Messages() {
  const { token, api, refreshStats } = useAdmin();
  const toast = useToast();
  const { data, loading, error, reload } = useFetch("/messages/", { token, initial: [] });
  const [list, setList] = useState([]);
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (data) setList(data); }, [data]);

  const shown = useMemo(() => (filter === "unread" ? list.filter((m) => !m.is_read) : list), [list, filter]);
  const open = list.find((m) => m.id === openId) || null;
  const unread = list.filter((m) => !m.is_read).length;

  async function setRead(msg, is_read) {
    setList((l) => l.map((m) => (m.id === msg.id ? { ...m, is_read } : m))); // instant feedback
    try {
      await api(`/messages/${msg.id}/`, { method: "PATCH", body: { is_read } });
      refreshStats();
    } catch (err) {
      setList((l) => l.map((m) => (m.id === msg.id ? { ...m, is_read: msg.is_read } : m)));
      toast(describeError(err), "error");
    }
  }

  function openMessage(msg) {
    setOpenId(msg.id);
    if (!msg.is_read) setRead(msg, true);
  }

  async function remove() {
    setBusy(true);
    try {
      await api(`/messages/${deleting.id}/`, { method: "DELETE" });
      setList((l) => l.filter((m) => m.id !== deleting.id));
      if (openId === deleting.id) setOpenId(null);
      toast("Message deleted");
      setDeleting(null);
      refreshStats();
    } catch (err) { toast(describeError(err), "error"); }
    setBusy(false);
  }

  return (
    <section className="adm-page">
      <header className="adm-page-head">
        <div><h1>Messages</h1><p className="adm-muted">Everything sent through your contact form. Only you can see this.</p></div>
      </header>

      {loading ? <Spinner /> : error ? (
        <div className="adm-banner error">Couldn’t load messages. <button className="adm-link" onClick={reload}>Try again</button></div>
      ) : list.length === 0 ? (
        <Empty icon={<BsInbox size={36} />} title="No messages yet" text="When someone fills in your contact form, it lands here." />
      ) : (
        <div className={`adm-inbox ${open ? "reading" : ""}`}>
          <div className="adm-inbox-list">
            <div className="adm-chips" role="tablist">
              <button role="tab" aria-selected={filter === "all"} className={filter === "all" ? "on" : ""} onClick={() => setFilter("all")}>All <em>{list.length}</em></button>
              <button role="tab" aria-selected={filter === "unread"} className={filter === "unread" ? "on" : ""} onClick={() => setFilter("unread")}>Unread <em>{unread}</em></button>
            </div>
            {shown.length === 0 && <p className="adm-muted adm-pad">You’re all caught up 🎉</p>}
            <ul>
              {shown.map((m) => (
                <li key={m.id}>
                  <button className={`adm-msg ${m.is_read ? "" : "unread"} ${m.id === openId ? "active" : ""}`} onClick={() => openMessage(m)}>
                    <span className="adm-dot" aria-label={m.is_read ? "Read" : "Unread"} />
                    <span className="adm-msg-main">
                      <strong>{m.full_name}</strong>
                      <span className="adm-msg-sub">{m.interest}</span>
                      <span className="adm-msg-prev">{m.details}</span>
                    </span>
                    <time>{fmtWhen(m.created)}</time>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <article className="adm-inbox-read">
            {!open ? (
              <div className="adm-empty"><BsEnvelopeOpenFill size={34} /><h3>Select a message</h3><p>Pick one from the list to read it.</p></div>
            ) : (
              <>
                <button className="adm-btn soft adm-back" onClick={() => setOpenId(null)}><BsArrowLeft /> Back</button>
                <header>
                  <h2>{open.full_name}</h2>
                  <p className="adm-muted">{fmtWhen(open.created)}</p>
                </header>
                <dl className="adm-meta">
                  <div><dt>Email</dt><dd><a href={`mailto:${open.email}`}>{open.email}</a></dd></div>
                  {open.phone && <div><dt>Phone</dt><dd><a href={`tel:${open.phone}`}>{open.phone}</a></dd></div>}
                  <div><dt>Interested in</dt><dd>{open.interest}</dd></div>
                  <div><dt>Budget</dt><dd>{open.budget}</dd></div>
                  <div><dt>Country</dt><dd>{open.country}</dd></div>
                </dl>
                <div className="adm-body">{open.details}</div>
                <div className="adm-read-actions">
                  <a className="adm-btn primary" href={`mailto:${open.email}?subject=${encodeURIComponent(`Re: ${open.interest}`)}`}><BsEnvelopeFill /> Reply by email</a>
                  {digits(open.phone).length >= 8 && (
                    <a className="adm-btn soft" href={`https://wa.me/${digits(open.phone)}`} target="_blank" rel="noreferrer"><BsWhatsapp /> WhatsApp</a>
                  )}
                  <button className="adm-btn soft" onClick={() => setRead(open, !open.is_read)}>{open.is_read ? "Mark unread" : "Mark read"}</button>
                  <button className="adm-btn danger-soft" onClick={() => setDeleting(open)}><BsTrash3Fill /> Delete</button>
                </div>
              </>
            )}
          </article>
        </div>
      )}

      {deleting && (
        <ConfirmDialog title="Delete this message?" message={`The message from ${deleting.full_name} will be removed permanently.`}
          busy={busy} onConfirm={remove} onCancel={() => setDeleting(null)} />
      )}
    </section>
  );
}
