import { useEffect, useRef, useState } from "react";

export const Tape = ({ variant = "" }) => <span className={`tape ${variant ? `tape--${variant}` : ""}`} aria-hidden="true" />;

/** A taped photo. `tilt` is a number of degrees. */
export function Polaroid({ src, alt = "", caption, tilt = 0, tape = "", className = "", style }) {
  return (
    <figure className={`polaroid ${className}`} style={{ "--tilt": `${tilt}deg`, ...style }}>
      <Tape variant={tape} />
      <img src={src} alt={alt} loading="lazy" decoding="async" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/** Fades a block in once it scrolls into view. */
export function Reveal({ as: Tag = "div", className = "", children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setShown(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={`reveal ${shown ? "in" : ""} ${className}`} {...rest}>{children}</Tag>;
}

export function StateMessage({ loading, error, empty, emptyText = "Nothing here yet.", children }) {
  if (loading) return <div className="state-box" role="status">loading…</div>;
  if (error) return <div className="state-box" role="alert">couldn’t load this<small>The server didn’t answer. Please refresh in a moment.</small></div>;
  if (empty) return <div className="state-box">{emptyText}</div>;
  return children;
}
