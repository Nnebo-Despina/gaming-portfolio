import { useState } from "react";
import { Link } from "react-router-dom";
import { BsPlusLg } from "react-icons/bs";
import useFetch from "../hooks/useApi";
import { Reveal, StateMessage } from "../components/Notebook";
import "../styles/Services.css";

const STEPS = [
  { n: "01", title: "Give a project", text: "Tell me what you’re building and who it’s for. We agree on the scope, the timeline and what ‘done’ looks like.", tone: "yellow", tilt: -2 },
  { n: "02", title: "Make your payment", text: "Once everything is confirmed, a smooth and transparent payment kicks off the design or development work.", tone: "pink", tilt: 1.5 },
  { n: "03", title: "Receive your work", text: "You get a refined, responsive product, ready for use, feedback or deployment, depending on what you need.", tone: "green", tilt: -1 },
];

function Faq({ item, open, onToggle }) {
  return (
    <div className={`faq ${open ? "open" : ""}`}>
      <button className="faq-q" onClick={onToggle} aria-expanded={open} aria-controls={`faq-${item.id}`}>
        <span>{item.question}</span>
        <span className="faq-plus" aria-hidden="true"><BsPlusLg /></span>
      </button>
      <div className="faq-a" id={`faq-${item.id}`} role="region">
        <p>{item.answer}</p>
      </div>
    </div>
  );
}

export default function Services() {
  const { data, loading, error } = useFetch("/faqs/", { initial: [] });
  const [openId, setOpenId] = useState(null);
  const faqs = data ?? [];

  return (
    <>
      <header className="page-head">
        <span className="hand">how we’ll work together</span>
        <h1 className="page-title">My Process</h1>
        <p className="page-lede">Simple, structured and focused on results. Every project goes from idea to polished interface with clarity, creativity and attention to detail.</p>
      </header>

      <Reveal as="ol" className="steps">
        {STEPS.map((s) => (
          <li key={s.n} className={`step bg-${s.tone}`} style={{ "--tilt": `${s.tilt}deg` }}>
            <span className="pixel step-n">{s.n}</span>
            <h2>{s.title}</h2>
            <p>{s.text}</p>
          </li>
        ))}
      </Reveal>

      <section className="faq-sec" aria-labelledby="faq-title">
        <div className="faq-head">
          <span className="hand">got questions?</span>
          <h2 id="faq-title" className="pixel faq-title">F.A.Q.</h2>
          <p>Quick answers about my process, pricing, delivery and how I work with clients.</p>
          <Link to="/contact" className="btn-line">Ask me directly →</Link>
        </div>
        <div className="faq-list">
          <StateMessage loading={loading} error={error} empty={faqs.length === 0} emptyText="Questions coming soon ✎">
            {faqs.map((f) => (
              <Faq key={f.id} item={f} open={openId === f.id} onToggle={() => setOpenId(openId === f.id ? null : f.id)} />
            ))}
          </StateMessage>
        </div>
      </section>
    </>
  );
}
