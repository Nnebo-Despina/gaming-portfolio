// One place that talks to the Django backend.
export const API = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

/** Turn whatever Django REST sends back into one readable sentence. */
export function describeError(err) {
  if (!err) return "";
  if (err.name === "TypeError") return "Can't reach the server. Check your internet or try again soon.";
  const d = err.data;
  if (d && typeof d === "object") {
    if (typeof d.detail === "string") return d.detail;
    const parts = Object.entries(d).map(([field, msgs]) => {
      const text = Array.isArray(msgs) ? msgs.join(" ") : String(msgs);
      return field === "non_field_errors" ? text : `${field.replace(/_/g, " ")}: ${text}`;
    });
    if (parts.length) return parts.join(" • ");
  }
  return err.message || "Something went wrong.";
}

/**
 * apiFetch("/faqs/")                              -> public GET
 * apiFetch("/faqs/", { method:"POST", body, token }) -> JSON or FormData body
 */
export async function apiFetch(path, { method = "GET", body, token, signal } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Token ${token}`;
  let payload;
  if (body instanceof FormData) {
    payload = body; // the browser sets the multipart boundary itself
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  const res = await fetch(`${API}${path}`, { method, headers, body: payload, signal });
  if (res.status === 204) return null;
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty or non-JSON body */
  }
  if (!res.ok) throw new ApiError(`Request failed (${res.status})`, res.status, data);
  return data;
}

/** "www.figma.com/x" -> "https://www.figma.com/x". Leaves full URLs, mailto: and tel: alone. */
export function toUrl(link) {
  const l = (link || "").trim();
  if (!l) return "";
  return /^(https?:|mailto:|tel:)/i.test(l) ? l : `https://${l}`;
}
