// js/app.js
import { sueloSchema, SUELO_FORM_TYPE, SUELO_CSV_BASENAME } from "../schemas/suelo.js";
import { addRecord, updateRecord, listRecordsByFormType, deleteRecordsByFormType } from "./db.js";
import { clampInt, isIntString, todayISO } from "./utils.js";
import { recordsToCSV, downloadCSV } from "./export.js";

const state = {
  schema: sueloSchema,
  editingId: null,
};

function qs(sel) {
  const el = document.querySelector(sel);
  if (!el) throw new Error(`No se encontró el elemento: ${sel}`);
  return el;
}

function setStatus(msg) {
  qs("#status").textContent = msg;
}

function render() {
  const app = qs("#app");
  app.innerHTML = `
    <section class="card">
      <h2>Formulario Suelo</h2>

      <div class="toolbar">
        <button data-action="nuevo">Nuevo registro</button>
        <button data-action="guardar">Guardar</button>
        <button data-action="ver_registros">Ver registros</button>
        <button data-action="exportar_csv">Exportar CSV</button>
        <button data-action="borrar_suelo" class="danger">Borrar registros (suelo)</button>
      </div>

      <div class="status" id="status"></div>

      <form id="form_suelo"></form>

      <div id="panel_registros" class="panel" hidden>
        <h3>Registros guardados (suelo)</h3>
        <div id="tabla_registros"></div>
      </div>
    </section>
  `;

  renderFormFields();
  setStatus("Listo.");
}

function renderFormFields() {
  const form = qs("#form_suelo");
  const { fields } = state.schema;

  form.innerHTML = fields.map((f) => {
    if (f.type === "fixed") {
      return `
        <div class="field">
          <label>${f.label}</label>
          <input type="text" data-key="${f.key}" value="${f.value}" readonly />
        </div>
      `;
    }

    if (f.type === "select") {
      const opts = f.options.map((o) => `<option value="${o.value}">${o.value} - ${o.label}</option>`).join("");
      return `
        <div class="field">
          <label>${f.label}${f.required ? " *" : ""}</label>
          <select data-key="${f.key}" ${f.required ? "required" : ""}>
            <option value="">Seleccione...</option>
            ${opts}
          </select>
        </div>
      `;
    }

    if (f.type === "date") {
      return `
        <div class="field">
          <label>${f.label}${f.required ? " *" : ""}</label>
          <input type="date" data-key="${f.key}" ${f.required ? "required" : ""} value="${todayISO()}" />
        </div>
      `;
    }

    const inputType = f.type === "text" ? "text" : "number";
    const min = f.type === "percent_int" ? 0 : "";
    const max = f.type === "percent_int" ? 100 : "";
    const step = f.type === "text" ? "" : "1";

    return `
      <div class="field">
        <label>${f.label}${f.required ? " *" : ""}</label>
        <input
          type="${inputType}"
          data-key="${f.key}"
          ${f.required ? "required" : ""}
          ${min !== "" ? `min="${min}"` : ""}
          ${max !== "" ? `max="${max}"` : ""}
          ${step ? `step="${step}"` : ""}
        />
      </div>
    `;
  }).join("");
}

function readFormData() {
  const form = qs("#form_suelo");
  const inputs = form.querySelectorAll("[data-key]");
  const data = {};

  inputs.forEach((el) => {
    const key = el.getAttribute("data-key");
    data[key] = el.value ?? "";
  });

  return data;
}

function validateFormData(data) {
  const errors = [];

  for (const f of state.schema.fields) {
    const v = data[f.key];

    if (f.required && (v == null || String(v).trim() === "")) {
      errors.push(`Falta campo obligatorio: ${f.key}`);
      continue;
    }

    if (f.type === "number_int" && String(v).trim() !== "") {
      if (!isIntString(v)) errors.push(`${f.key} debe ser entero`);
    }

    if (f.type === "percent_int" && String(v).trim() !== "") {
      if (!isIntString(v)) {
        errors.push(`${f.key} debe ser entero (0-100)`);
      } else {
        const clamped = clampInt(v, 0, 100);
        if (clamped === null) errors.push(`${f.key} inválido`);
      }
    }

    if (f.type === "fixed") {
      data[f.key] = f.value;
    }
  }

  for (const f of state.schema.fields) {
    if (f.type === "percent_int") {
      const clamped = clampInt(data[f.key], 0, 100);
      data[f.key] = clamped == null ? "" : String(clamped);
    }
    if (f.type === "number_int") {
      if (String(data[f.key]).trim() === "") continue;
      data[f.key] = String(Math.trunc(Number(data[f.key])));
    }
  }

  return errors;
}

function fillFormForEdit(record) {
  state.editingId = record.id;

  const form = qs("#form_suelo");
  const inputs = form.querySelectorAll("[data-key]");

  inputs.forEach((el) => {
    const key = el.getAttribute("data-key");
    el.value = record.data?.[key] ?? "";
  });

  setStatus(`Editando registro ID: ${record.id}`);
}

function clearForm() {
  state.editingId = null;
  renderFormFields();
  setStatus("Formulario listo para nuevo registro.");
}

async function showRecordsPanel() {
  const panel = qs("#panel_registros");
  const container = qs("#tabla_registros");

  const records = await listRecordsByFormType(SUELO_FORM_TYPE);

  if (!records.length) {
    container.innerHTML = `<p>No hay registros guardados.</p>`;
    panel.hidden = false;
    return;
  }

  const rows = records.map((r) => {
    const d = r.data || {};
    return `
      <tr>
        <td>${d["fecha"] ?? ""}</td>
        <td>${d["Rodal"] ?? ""}</td>
        <td>${d["Codigo_Parcela"] ?? ""}</td>
        <td>${d["Observador"] ?? ""}</td>
        <td><button data-action="editar_registro" data-id="${r.id}">Editar</button></td>
      </tr>
    `;
  }).join("");

  container.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>fecha</th>
          <th>Rodal</th>
          <th>Codigo_Parcela</th>
          <th>Observador</th>
          <th>Acción</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;

  panel.hidden = false;
}

async function exportSueloCSV() {
  const records = await listRecordsByFormType(SUELO_FORM_TYPE);

  if (!records.length) {
    setStatus("No hay registros para exportar.");
    return;
  }

  const csvText = recordsToCSV({
    records,
    csvColumns: state.schema.csvColumns,
  });

  downloadCSV({ csvText, baseName: SUELO_CSV_BASENAME });
  setStatus("CSV generado.");
}

// Event delegation
document.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;

  const action = btn.getAttribute("data-action");

  try {
    if (action === "nuevo") {
      clearForm();
      return;
    }

    if (action === "guardar") {
      const data = readFormData();
      const errs = validateFormData(data);

      if (errs.length) {
        setStatus("Errores: " + errs.join(" | "));
        return;
      }

      if (state.editingId) {
        await updateRecord({ id: state.editingId, data });
        setStatus("Registro actualizado.");
      } else {
        await addRecord({ form_type: SUELO_FORM_TYPE, data });
        setStatus("Registro guardado.");
      }

      return;
    }

    if (action === "ver_registros") {
      await showRecordsPanel();
      return;
    }

    if (action === "editar_registro") {
      const id = btn.getAttribute("data-id");
      const records = await listRecordsByFormType(SUELO_FORM_TYPE);
      const rec = records.find((r) => r.id === id);
      if (!rec) {
        setStatus("No se encontró el registro a editar.");
        return;
      }
      fillFormForEdit(rec);
      return;
    }

    if (action === "exportar_csv") {
      await exportSueloCSV();
      return;
    }

    if (action === "borrar_suelo") {
      const ok = confirm("¿Seguro que deseas borrar TODOS los registros guardados del formulario de suelo?");
      if (!ok) {
        setStatus("Borrado cancelado.");
        return;
      }
      const count = await deleteRecordsByFormType(SUELO_FORM_TYPE);
      setStatus(`Registros de suelo borrados: ${count}`);
      const panel = qs("#panel_registros");
      if (!panel.hidden) await showRecordsPanel();
      clearForm();
      return;
    }
  } catch (err) {
    setStatus("Error: " + (err?.message ?? String(err)));
  }
});

document.addEventListener("DOMContentLoaded", () => {
  render();
});
