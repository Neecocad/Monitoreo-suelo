// js/utils.js
export function safeFilePart(str) {
  return String(str)
    .trim()
    .replace(/[\/\\:*?"<>|]+/g, "_")
    .replace(/\s+/g, "_");
}

export function todayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function uuid() {
  if (crypto?.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function isIntString(v) {
  return /^-?\d+$/.test(String(v).trim());
}

export function clampInt(n, min, max) {
  const x = Number(n);
  if (!Number.isFinite(x)) return null;
  const xi = Math.trunc(x);
  if (xi < min) return min;
  if (xi > max) return max;
  return xi;
}

export function escapeCSVCell(value) {
  const s = value == null ? "" : String(value);
  if (/[;"\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}
