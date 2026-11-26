import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="page-head" style={{ textAlign: "center", padding: "80px 0" }}>
      <span className="hand">oops, wrong page</span>
      <h1 className="page-title">404</h1>
      <p className="page-lede" style={{ margin: "16px auto 28px" }}>That page doesn’t exist, or it may have moved.</p>
      <Link to="/" className="btn-black"><span className="btn-ico">↗</span> Back home</Link>
    </section>
  );
}
