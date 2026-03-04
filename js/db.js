// js/db.js
import { uuid } from "./utils.js";

const DB_NAME = "formularios_offline";
const DB_VERSION = 1;
const STORE_NAME = "registros";

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = () => {
      const db = req.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("by_form_type", "form_type", { unique: false });
        store.createIndex("by_fecha", "data.fecha", { unique: false });
        store.createIndex("by_rodal_parcela", ["data.Rodal", "data.Codigo_Parcela"], { unique: false });
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx(db, mode = "readonly") {
  return db.transaction(STORE_NAME, mode).objectStore(STORE_NAME);
}

export async function addRecord({ form_type, data }) {
  const db = await openDB();
  const store = tx(db, "readwrite");

  const record = {
    id: uuid(),
    form_type,
    data,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  return new Promise((resolve, reject) => {
    const req = store.add(record);
    req.onsuccess = () => resolve(record);
    req.onerror = () => reject(req.error);
  });
}

export async function updateRecord({ id, data }) {
  const db = await openDB();
  const store = tx(db, "readwrite");

  return new Promise((resolve, reject) => {
    const getReq = store.get(id);
    getReq.onerror = () => reject(getReq.error);
    getReq.onsuccess = () => {
      const rec = getReq.result;
      if (!rec) return reject(new Error("Registro no encontrado para editar"));

      const updated = { ...rec, data, updatedAt: Date.now() };

      const putReq = store.put(updated);
      putReq.onerror = () => reject(putReq.error);
      putReq.onsuccess = () => resolve(updated);
    };
  });
}

export async function listRecordsByFormType(form_type) {
  const db = await openDB();
  const store = tx(db, "readonly");
  const idx = store.index("by_form_type");

  return new Promise((resolve, reject) => {
    const req = idx.getAll(form_type);
    req.onsuccess = () => {
      const rows = (req.result || []).sort((a, b) => (b.updatedAt ?? b.createdAt) - (a.updatedAt ?? a.createdAt));
      resolve(rows);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function deleteRecordsByFormType(form_type) {
  const db = await openDB();
  const store = tx(db, "readwrite");
  const idx = store.index("by_form_type");

  return new Promise((resolve, reject) => {
    const cursorReq = idx.openCursor(IDBKeyRange.only(form_type));
    let count = 0;

    cursorReq.onerror = () => reject(cursorReq.error);
    cursorReq.onsuccess = (e) => {
      const cursor = e.target.result;
      if (!cursor) return resolve(count);

      const delReq = cursor.delete();
      delReq.onerror = () => reject(delReq.error);
      delReq.onsuccess = () => {
        count += 1;
        cursor.continue();
      };
    };
  });
}
