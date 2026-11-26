import { SITE } from "../siteConfig";
import useFetch from "../hooks/useApi";
import { useSocials } from "../context/SiteData";
import { monthYear } from "../utils";
import { Polaroid, Reveal, StateMessage } from "../components/Notebook";
import SocialIcon from "../components/SocialIcon";
import { BsEnvelopeFill, BsGeoAltFill, BsTelephoneFill } from "react-icons/bs";
import "../styles/AboutMe.css";

const TONES = ["yellow", "mint", "sky", "pink", "cream"];

function Timeline({ title, hand, items, loading, error, render }) {
  return (
    <section className="tl" aria-label={title}>
      <h2 className="pixel tl-title">{title}</h2>
      <span className="hand tl-hand">{hand}</span>
      <StateMessage loading={loading} error={error} empty={items.length === 0} emptyText="Coming soon ✎">
        <ol className="tl-list">
          {items.map((item, i) => {
            const r = render(item);
            return (
              <li key={item.id} className="tl-item" style={{ "--tilt": `${[-0.8, 0.6, -0.4][i % 3]}deg` }}>
                <span className={`sticker bg-${TONES[i % TONES.length]} tl-date`}>{r.date}</span>
                <h3>{r.title}</h3>
                {r.place && <p className="tl-place">{r.place}</p>}
                {r.text && <p className="tl-text">{r.text}</p>}
              </li>
            );
          })}
        </ol>
      </StateMessage>
    </section>
  );
}

export default function AboutMe() {
  const { socials } = useSocials();
  const exp = useFetch("/experience/", { initial: [] });
  const edu = useFetch("/education/", { initial: [] });

  return (
    <>
      <header className="page-head">
        <span className="hand">hello, I’m smartte!</span>
        <h1 className="page-title">About</h1>
      </header>

      <section className="bio">
        <div className="bio-tabs" aria-label="Find me online">
          {socials.filter((s) => s.platform !== "email").slice(0, 5).map((s, i) => (
            <a key={s.id} href={s.url} target="_blank" rel="noreferrer" className={`bio-tab bg-${["yellow", "pink", "green", "blue", "mint"][i]}`}>
              <SocialIcon platform={s.platform} size={13} /> {s.platform}
            </a>
          ))}
        </div>

        <div className="bio-card">
          <span className="sticker bg-yellow bio-label" style={{ "--tilt": "-2deg" }}>Main bio</span>
          <Polaroid src="/img/smartte-2.jpg" alt="smartte" caption="Hi there :)" tilt={4} className="bio-pic" />
          <p className="hand bio-lead">
            I’m a UI/UX designer and frontend developer who enjoys turning ideas into clean,
            functional and visually engaging digital experiences.
          </p>
          <p className="bio-body">
            I focus on interfaces that feel intuitive, modern and easy to use while solving real
            user problems. I design in Figma, build with React and Flutter, and I like to carry a
            project all the way from the first sketch to a live, working product.
          </p>
          <ul className="bio-facts">
            <li><BsGeoAltFill aria-hidden="true" /> {SITE.location}</li>
            <li><BsEnvelopeFill aria-hidden="true" /> <a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><BsTelephoneFill aria-hidden="true" /> <a href={`tel:+${SITE.whatsapp}`}>{SITE.phone}</a></li>
          </ul>
        </div>
      </section>

      <Reveal className="tl-wrap">
        <Timeline
          title="Experience" hand="where I’ve been building"
          items={exp.data ?? []} loading={exp.loading} error={exp.error}
          render={(e) => ({
            date: `${monthYear(e.start_date)} – ${e.is_current ? "Present" : e.end_date ? monthYear(e.end_date) : "Present"}`,
            title: e.role,
            place: [e.company, e.location].filter(Boolean).join(" · "),
            text: e.description,
          })}
        />
        <Timeline
          title="Education" hand="where I’ve been learning"
          items={edu.data ?? []} loading={edu.loading} error={edu.error}
          render={(e) => ({
            date: e.end_year && e.end_year !== e.start_year ? `${e.start_year} – ${e.end_year}` : `${e.start_year}`,
            title: e.qualification,
            place: e.school,
            text: e.description,
          })}
        />
      </Reveal>
    </>
  );
}
