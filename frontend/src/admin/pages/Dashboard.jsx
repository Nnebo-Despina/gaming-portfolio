import { Link } from "react-router-dom";
import { BsArrowRight, BsEnvelopeFill, BsFolderFill, BsQuestionCircleFill, BsStarFill } from "react-icons/bs";
import { useEffect } from "react";
import { useAdmin } from "../AdminAuth";
import { Spinner, fmtWhen } from "../ui";

export default function Dashboard() {
  const { stats, refreshStats, username } = useAdmin();
  useEffect(() => { refreshStats(); }, [refreshStats]);

  if (!stats) return <Spinner />;

  const cards = [
    { label: "Projects", value: stats.projects, sub: `${stats.featured} featured`, tone: "lilac", icon: <BsFolderFill />, to: "projects" },
    { label: "Unread messages", value: stats.unread, sub: `${stats.messages} in total`, tone: "mint", icon: <BsEnvelopeFill />, to: "messages" },
    { label: "FAQ", value: stats.faqs, sub: "questions answered", tone: "cream", icon: <BsQuestionCircleFill />, to: "faqs" },
    { label: "Experience & education", value: stats.experience + stats.education, sub: `${stats.socials} social links`, tone: "sky", icon: <BsStarFill />, to: "experience" },
  ];

  return (
    <section className="adm-page">
      <header className="adm-page-head">
        <div><h1>Hello, {(username || "smartte").replace(/^./, (c) => c.toUpperCase())}!</h1><p className="adm-muted">Here’s what’s happening on your portfolio.</p></div>
      </header>

      <div className="adm-stats">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className={`adm-stat ${c.tone}`}>
            <span className="adm-stat-ico">{c.icon}</span>
            <strong>{c.value}</strong>
            <span>{c.label}</span>
            <small>{c.sub}</small>
          </Link>
        ))}
      </div>

      <div className="adm-dash-grid">
        <div className="adm-panel">
          <header><h2>Latest messages</h2><Link to="messages" className="adm-link">View all <BsArrowRight /></Link></header>
          {stats.latest_messages.length === 0 ? (
            <p className="adm-muted adm-pad">No messages yet. They’ll show up here.</p>
          ) : (
            <ul className="adm-latest">
              {stats.latest_messages.map((m) => (
                <li key={m.id}>
                  <Link to="messages">
                    <span className={`adm-dot ${m.is_read ? "" : "on"}`} aria-label={m.is_read ? "Read" : "Unread"} />
                    <span><strong>{m.full_name}</strong><small>{m.interest}</small></span>
                    <time>{fmtWhen(m.created)}</time>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="adm-promo">
          <h2>Add your newest work <em>today</em></h2>
          <p>Upload a cover, add the links, and it’s live on your site in seconds.</p>
          <Link to="projects" className="adm-btn accent">Add a project</Link>
        </div>
      </div>
    </section>
  );
}
