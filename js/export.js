// js/export.js
import { escapeCSVCell, safeFilePart, todayISO } from "./utils.js";

export function recordsToCSV({ records, csvColumns }) {
  const sep = ";";
  const bom = "\ufeff";

  const header = csvColumns.map(escapeCSVCell).join(sep);

  const lines = records.map((r) => {
    const row = csvColumns.map((col) => escapeCSVCell(r.data?.[col] ?? ""));
    return row.join(sep);
  });

  return bom + header + "\n" + lines.join("\n");
}

export function downloadCSV({ csvText, baseName }) {
  const fname = `${safeFilePart(baseName)}_${todayISO()}.csv`;
  const blob = new Blob([csvText], { type: "text/csv;charset=utf-8" });

  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = fname;
  document.body.appendChild(a);
  a.click();

  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 0);
}
