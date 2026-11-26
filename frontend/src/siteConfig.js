// Things that belong to you, in one place. Social links are NOT here: they come
// from the backend, so you can change them in the admin dashboard.
export const SITE = {
  name: "smartte",
  fullName: "smartte Nnebo",
  location: "Enugu, Nigeria",
  email: "smarttennebs22@gmail.com",
  phone: "+234 813 5744 702",
  whatsapp: "2348135744702",
  url: "https://smartte-portfolio.vercel.app",
};

export const CATEGORIES = [
  {
    slug: "mobile-ui",
    label: "Mobile UI",
    title: "Mobile UI/UX Designs",
    blurb: "Intuitive layouts, smooth flows and modern interface design for real user needs.",
    color: "yellow",
  },
  {
    slug: "web-ui",
    label: "Web UI",
    title: "Website & Web App UI/UX",
    blurb: "Designs crafted to improve usability, visual clarity and the overall experience on the web.",
    color: "pink",
  },
  {
    slug: "web-dev",
    label: "Web Dev",
    title: "Website Development",
    blurb: "Built with clean code, responsive layouts and performance-focused frontend work.",
    color: "green",
  },
];

export const categoryLabel = (slug) => CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
