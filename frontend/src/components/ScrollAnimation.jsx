import "../styles/ScrollAnimation.css";

const WORDS = ["Design", "Development", "Prototyping", "Strategy", "Branding"];

/** Scrolling strip of words, like washi tape across the page. */
export default function ScrollAnimation() {
  const row = (key) => (
    <div className="marquee-row" key={key} aria-hidden={key === "b"}>
      {WORDS.map((w, i) => (
        <span key={w} className={`bg-${["yellow", "pink", "green", "sky", "cream"][i]}`}>{w}</span>
      ))}
    </div>
  );
  return (
    <div className="marquee" role="presentation">
      <div className="marquee-track">{row("a")}{row("b")}</div>
    </div>
  );
}
