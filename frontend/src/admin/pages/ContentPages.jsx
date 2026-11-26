import { BsBriefcaseFill, BsMortarboardFill, BsQuestionCircleFill, BsShareFill } from "react-icons/bs";
import ResourceManager from "../ResourceManager";
import { monthYear } from "../../utils";
import SocialIcon from "../../components/SocialIcon";

const clip = (text = "", n = 90) => (text.length > n ? `${text.slice(0, n).trim()}…` : text);
const orderField = { name: "order", label: "Order", type: "number", min: 0, half: true, help: "Lower numbers show first." };

/* ------------------------------------------------------------------ FAQ */
export function Faqs() {
  return (
    <ResourceManager
      title="FAQ" subtitle="Questions people ask before hiring you. Shown on the Services page."
      endpoint="/faqs/" noun="Question" icon={<BsQuestionCircleFill size={34} />}
      describe={(r) => r.question}
      blank={{ order: 0 }}
      fields={[
        { name: "question", label: "Question", required: true, placeholder: "How long does a project take?" },
        { name: "answer", label: "Answer", type: "textarea", rows: 5, required: true },
        orderField,
      ]}
      columns={[
        { label: "Question", render: (r) => <strong>{r.question}</strong> },
        { label: "Answer", className: "adm-muted", render: (r) => clip(r.answer) },
        { label: "Order", render: (r) => r.order },
      ]}
    />
  );
}

/* ------------------------------------------------------------------ social links */
const PLATFORMS = [
  ["behance", "Behance"], ["twitter", "X / Twitter"], ["linkedin", "LinkedIn"], ["github", "GitHub"],
  ["instagram", "Instagram"], ["tiktok", "TikTok"], ["whatsapp", "WhatsApp"], ["telegram", "Telegram"],
  ["fiverr", "Fiverr"], ["email", "Email"], ["other", "Other"],
];

export function Socials() {
  return (
    <ResourceManager
      title="Social links" subtitle="Appear in the top bar, footer, About and Contact pages."
      endpoint="/socials/" noun="Link" icon={<BsShareFill size={32} />}
      describe={(r) => `${r.platform}: ${r.label}`}
      blank={{ platform: "instagram", order: 0 }}
      fields={[
        { name: "platform", label: "Platform", type: "select", options: PLATFORMS, required: true, half: true },
        { ...orderField },
        { name: "label", label: "Text shown", required: true, placeholder: "@callme_smartte" },
        { name: "url", label: "Link", required: true, placeholder: "https://instagram.com/callme_smartte",
          help: "Use the full link. For email use mailto:you@example.com, for WhatsApp https://wa.me/234…" },
      ]}
      columns={[
        { label: "Platform", render: (r) => <span className="adm-inline"><SocialIcon platform={r.platform} /> {PLATFORMS.find((p) => p[0] === r.platform)?.[1] ?? r.platform}</span> },
        { label: "Text", render: (r) => <strong>{r.label}</strong> },
        { label: "Link", className: "adm-muted adm-break", render: (r) => r.url },
        { label: "Order", render: (r) => r.order },
      ]}
    />
  );
}

/* ------------------------------------------------------------------ experience */
export function ExperiencePage() {
  return (
    <ResourceManager
      title="Experience" subtitle="Your work history, shown on the About page."
      endpoint="/experience/" noun="Experience" icon={<BsBriefcaseFill size={32} />}
      describe={(r) => `${r.role} at ${r.company}`}
      blank={{ order: 0, is_current: false }}
      fields={[
        { name: "role", label: "Role", required: true, placeholder: "Frontend Developer" },
        { name: "company", label: "Company / client", required: true, half: true },
        { name: "location", label: "Location", half: true, placeholder: "Remote" },
        { name: "start_date", label: "Start date", type: "date", required: true, half: true },
        { name: "end_date", label: "End date", type: "date", nullable: true, half: true, help: "Leave empty if it’s ongoing." },
        { name: "is_current", label: "I still work here", type: "checkbox", half: true },
        { ...orderField },
        { name: "description", label: "What you did", type: "textarea", rows: 4 },
      ]}
      columns={[
        { label: "Role", render: (r) => <strong>{r.role}</strong> },
        { label: "Company", render: (r) => r.company },
        { label: "When", render: (r) => `${monthYear(r.start_date)} – ${r.is_current || !r.end_date ? "Present" : monthYear(r.end_date)}` },
        { label: "Order", render: (r) => r.order },
      ]}
    />
  );
}

/* ------------------------------------------------------------------ education */
export function EducationPage() {
  return (
    <ResourceManager
      title="Education" subtitle="Schools, programs and courses, shown on the About page."
      endpoint="/education/" noun="Education" icon={<BsMortarboardFill size={32} />}
      describe={(r) => `${r.qualification} at ${r.school}`}
      blank={{ order: 0 }}
      fields={[
        { name: "qualification", label: "Qualification / course", required: true, placeholder: "Software Development" },
        { name: "school", label: "School", required: true },
        { name: "start_year", label: "Start year", type: "number", required: true, half: true, min: 1950 },
        { name: "end_year", label: "End year", type: "number", nullable: true, half: true, min: 1950, help: "Leave empty if ongoing." },
        { ...orderField },
        { name: "description", label: "Description", type: "textarea", rows: 4 },
      ]}
      columns={[
        { label: "Qualification", render: (r) => <strong>{r.qualification}</strong> },
        { label: "School", render: (r) => r.school },
        { label: "Years", render: (r) => (r.end_year && r.end_year !== r.start_year ? `${r.start_year} – ${r.end_year}` : r.start_year) },
        { label: "Order", render: (r) => r.order },
      ]}
    />
  );
}
