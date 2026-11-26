import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { describeError } from "../../api";
import { useAdmin } from "../AdminAuth";

export default function Login() {
  const { login, isAuthed } = useAdmin();
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (isAuthed) return <Navigate to={location.state?.from || "/admin"} replace />;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(user, pass);
      navigate(location.state?.from || "/admin", { replace: true });
    } catch (err) {
      setError(err.status === 429 ? "Too many attempts. Please wait a while and try again." : describeError(err));
      setBusy(false);
    }
  }

  return (
    <div className="adm-login">
      <form className="adm-login-card" onSubmit={submit}>
        <img src="/img/logo.svg" alt="" width="52" height="52" />
        <h1>Welcome back</h1>
        <p className="adm-muted">Sign in to manage your portfolio.</p>
        {error && <p className="adm-banner error" role="alert">{error}</p>}
        <div className="adm-field">
          <label htmlFor="u">Username</label>
          <input id="u" value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username" autoFocus required />
        </div>
        <div className="adm-field">
          <label htmlFor="p">Password</label>
          <input id="p" type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" required />
        </div>
        <button className="adm-btn primary full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        <Link to="/" className="adm-link center">← Back to site</Link>
      </form>
    </div>
  );
}
