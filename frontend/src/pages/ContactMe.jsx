import { useState } from "react";
import { BsEnvelopeFill, BsGeoAltFill, BsTelephoneFill, BsWhatsapp } from "react-icons/bs";
import database from "../../public/portfolioData/portfolio-db.json";
import { apiFetch, describeError } from "../api";
import { SITE } from "../siteConfig";
import { useSocials } from "../context/SiteData";
import { Polaroid } from "../components/Notebook";
import SocialIcon from "../components/SocialIcon";
import "../styles/ContactMe.css";

const INTERESTS = ["Mobile UI/UX Design", "Website UI/UX Design", "Frontend Website Development"];
const BUDGETS = ["< $100", "$100 - $500", "$501 - $1000", "$1001 - $3000", "$3001+"];
const COUNTRIES = ["Nigeria", ...database.countries.filter((c) => c !== "Nigeria")];
const EMPTY = { full_name: "", email: "", phone: "", interest: "", budget: "", country: "Nigeria", details: "", website: "" };

function validate(f) {
  const errors = {};
  if (f.full_name.trim().length < 2) errors.full_name = "Please tell me your name.";
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) errors.email = "That email doesn’t look right.";
  if (!f.interest) errors.interest = "Pick what you’re interested in.";
  if (!f.budget) errors.budget = "Pick a budget range.";
  if (!f.country) errors.country = "Choose your country.";
  if (f.details.trim().length < 10) errors.details = "Tell me a little more (10+ characters).";
  return errors;
}

function Field({ label, error, required, children, id }) {
  return (
    <div className={`cf-field ${error ? "has-error" : ""}`}>
      <label htmlFor={id}>{label}{required && <b aria-hidden="true"> *</b>}</label>
      {children}
      {error && <small role="alert">{error}</small>}
    </div>
  );
}

export default function ContactMe() {
  const { socials } = useSocials();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: "idle", message: "" });

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  async function onSubmit(e) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setStatus({ state: "sending", message: "" });
    try {
      await apiFetch("/contact/", { method: "POST", body: form });
      setForm(EMPTY);
      setStatus({ state: "sent", message: "Thank you! Your message is on my desk. I’ll get back to you soon." });
    } catch (err) {
      const message = err.status === 429
        ? "You’ve sent a few messages already. Please try again in an hour, or reach me on WhatsApp."
        : describeError(err);
      setStatus({ state: "error", message });
    }
  }

  const whatsappHref = () => {
    const text = `Hello smartte 👋🏽\nI'd like to work with you.\n\nName: ${form.full_name}\nEmail: ${form.email}\nInterest: ${form.interest}\nBudget: ${form.budget}\nCountry: ${form.country}\n\nProject details:\n${form.details}`;
    return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
  };

  const sending = status.state === "sending";

  return (
    <>
      <header className="page-head contact-head">
        <span className="hand">Say Hello!</span>
        <h1 className="page-title">Contact</h1>
      </header>

      <div className="contact">
        <aside className="contact-side">
          <div className="contact-note">
            <span className="tape" aria-hidden="true" />
            <h2 className="pixel">Got a project idea?</h2>
            <p>I’m open to new projects and collaborations. Tell me what you have in mind and let’s make it clean, functional and a little bit delightful.</p>
            <ul>
              <li><BsEnvelopeFill aria-hidden="true" /><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
              <li><BsTelephoneFill aria-hidden="true" /><a href={`tel:+${SITE.whatsapp}`}>{SITE.phone}</a></li>
              <li><BsGeoAltFill aria-hidden="true" />{SITE.location}</li>
            </ul>
            {socials.length > 0 && (
              <div className="contact-socials">
                {socials.filter((s) => s.platform !== "email").map((s) => (
                  <a key={s.id} href={s.url} target="_blank" rel="noreferrer" aria-label={`${s.platform}: ${s.label}`} title={s.label}>
                    <SocialIcon platform={s.platform} size={17} />
                  </a>
                ))}
              </div>
            )}
          </div>
          
        </aside>

        <form className="cf" onSubmit={onSubmit} noValidate>
          {/* honeypot: hidden from people, irresistible to bots */}
          <div className="cf-hp" aria-hidden="true">
            <label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} /></label>
          </div>

          <div className="cf-row">
            <Field id="cf-name" label="Your name" required error={errors.full_name}>
              <input id="cf-name" value={form.full_name} onChange={set("full_name")} placeholder="Ex. John Doe" autoComplete="name" />
            </Field>
            <Field id="cf-email" label="Email" required error={errors.email}>
              <input id="cf-email" type="email" value={form.email} onChange={set("email")} placeholder="example@gmail.com" autoComplete="email" />
            </Field>
          </div>

          <div className="cf-row">
            <Field id="cf-phone" label="Phone">
              <input id="cf-phone" type="tel" value={form.phone} onChange={set("phone")} placeholder="Phone number" autoComplete="tel" />
            </Field>
            <Field id="cf-interest" label="I’m interested in" required error={errors.interest}>
              <select id="cf-interest" value={form.interest} onChange={set("interest")}>
                <option value="" disabled>Select</option>
                {INTERESTS.map((o) => <option key={o}>{o}</option>)}
              </select>
            </Field>
          </div>

          <div className="cf-row">
            <Field id="cf-budget" label="Budget" required error={errors.budget}>
              <select id="cf-budget" value={form.budget} onChange={set("budget")}>
                <option value="" disabled>Select budget</option>
                {BUDGETS.map((o) => <option key={o}>{o}</option>)}
              </select>
            </Field>
            <Field id="cf-country" label="Country" required error={errors.country}>
              <select id="cf-country" value={form.country} onChange={set("country")}>
                {COUNTRIES.map((o) => <option key={o}>{o}</option>)}
              </select>
            </Field>
          </div>

          <Field id="cf-details" label="Project details" required error={errors.details}>
            <textarea id="cf-details" rows="7" value={form.details} onChange={set("details")} placeholder="What are we building, and by when?" />
          </Field>

          <div className="cf-actions">
            <button type="submit" className="btn-black" disabled={sending}>
              <span className="btn-ico">↗</span> {sending ? "Sending…" : "Send message"}
            </button>
            <a className="btn-line" href={whatsappHref()} target="_blank" rel="noreferrer"><BsWhatsapp aria-hidden="true" /> Chat on WhatsApp</a>
          </div>

          <p className={`cf-status ${status.state}`} role="status" aria-live="polite">{status.message}</p>
        </form>
      </div>
    </>
  );
}
