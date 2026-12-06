/**
 * Normalize a finding's CWE field, which may be stored as an object
 * ({ id, name, url }), a string ("CWE-79" or "79"), or a number (79).
 */
export function formatCwe(cwe) {
  if (cwe == null || cwe === "") return null;

  if (typeof cwe === "string" || typeof cwe === "number") {
    const raw = String(cwe).trim();
    if (!raw) return null;
    const isNumeric = /^\d+$/.test(raw);
    const label = isNumeric
      ? `CWE-${raw}`
      : /^cwe-/i.test(raw)
      ? raw.toUpperCase()
      : raw;
    const numericId = isNumeric
      ? raw
      : /^cwe-(\d+)$/i.test(raw)
      ? raw.match(/^cwe-(\d+)$/i)[1]
      : null;

    return {
      label,
      name: null,
      url: numericId ? `https://cwe.mitre.org/data/definitions/${numericId}.html` : null,
      searchText: label,
    };
  }

  if (typeof cwe === "object") {
    const rawId = cwe.id != null ? String(cwe.id).trim() : "";
    const name = typeof cwe.name === "string" && cwe.name.trim() ? cwe.name.trim() : null;
    const url =
      typeof cwe.url === "string" && /^https?:\/\//i.test(cwe.url.trim())
        ? cwe.url.trim()
        : null;

    let label = null;
    if (rawId) {
      label = /^\d+$/.test(rawId)
        ? `CWE-${rawId}`
        : /^cwe-/i.test(rawId)
        ? rawId.toUpperCase()
        : rawId;
    } else if (name) {
      label = name;
    }

    if (!label) return null;

    return {
      label,
      name,
      url,
      searchText: [label, name].filter(Boolean).join(" "),
    };
  }

  return null;
}
