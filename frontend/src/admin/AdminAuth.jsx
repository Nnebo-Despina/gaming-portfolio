import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { apiFetch } from "../api";

const KEY = "portfolio_admin_token";
const AuthContext = createContext(null);

export const useAdmin = () => useContext(AuthContext);

function readToken() {
  try { return localStorage.getItem(KEY) || ""; } catch { return ""; }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readToken);
  const [checking, setChecking] = useState(Boolean(readToken()));
  const [username, setUsername] = useState("");
  const [stats, setStats] = useState(null);

  const logout = useCallback(() => {
    try { localStorage.removeItem(KEY); } catch { /* private mode */ }
    setToken("");
    setUsername("");
    setStats(null);
  }, []);

  /** apiFetch with your token attached. If the server says the token is dead, you're signed out. */
  const api = useCallback(
    async (path, opts = {}) => {
      try {
        return await apiFetch(path, { ...opts, token });
      } catch (err) {
        if (err.status === 401) logout();
        throw err;
      }
    },
    [token, logout],
  );

  const refreshStats = useCallback(() => {
    if (!token) return Promise.resolve();
    return api("/admin-stats/").then(setStats).catch(() => {});
  }, [api, token]);

  // On first load, check that a remembered token still works.
  useEffect(() => {
    if (!token) { setChecking(false); return undefined; }
    let alive = true;
    apiFetch("/auth/me/", { token })
      .then((me) => { if (alive) { setUsername(me.username); setChecking(false); } })
      .catch((err) => {
        if (!alive) return;
        if (err.status === 401 || err.status === 403) logout();
        setChecking(false);
      });
    return () => { alive = false; };
  }, [token, logout]);

  const login = useCallback(async (user, password) => {
    const res = await apiFetch("/auth/login/", { method: "POST", body: { username: user, password } });
    try { localStorage.setItem(KEY, res.token); } catch { /* private mode */ }
    setUsername(res.username);
    setToken(res.token);
  }, []);

  const signOut = useCallback(async () => {
    try { await apiFetch("/auth/logout/", { method: "POST", token }); } catch { /* already invalid */ }
    logout();
  }, [token, logout]);

  const value = useMemo(
    () => ({ token, username, checking, stats, refreshStats, api, login, logout: signOut, isAuthed: Boolean(token) }),
    [token, username, checking, stats, refreshStats, api, login, signOut],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
