/** "2026-01-01" -> "Jan 2026" (parsed by hand so timezones can't shift the month). */
export function monthYear(iso) {
  if (!iso) return "";
  const [y, m] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, 1).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}
