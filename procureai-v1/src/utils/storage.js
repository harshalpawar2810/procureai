// ============================================================
// utils/storage.js
// Centralised localStorage persistence layer for V1
// ============================================================

const KEY = 'procureai_v1';

const DEFAULT_STATE = {
  procurements: [],
  nextId: 1,
};

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    return JSON.parse(raw);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.error('[storage] Failed to persist state:', e);
  }
}

export function clearState() {
  localStorage.removeItem(KEY);
}

// ── Procurement helpers ──────────────────────────────────────

export function getProcurement(state, id) {
  return state.procurements.find((p) => p.id === id) ?? null;
}

export function upsertProcurement(state, proc) {
  const idx = state.procurements.findIndex((p) => p.id === proc.id);
  if (idx === -1) {
    state.procurements.push({ ...proc, updatedAt: Date.now() });
  } else {
    state.procurements[idx] = { ...proc, updatedAt: Date.now() };
  }
  return state;
}

export function deleteProcurement(state, id) {
  state.procurements = state.procurements.filter((p) => p.id !== id);
  return state;
}

export function createNewProcurement(state, fields) {
  const proc = {
    id: 'p' + state.nextId++,
    ...fields,
    status: 'draft',   // draft | vendors | emails | quotes | complete
    vendors: [],
    emailDrafts: {},
    quotes: [],
    report: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  state.procurements.push(proc);
  return proc;
}
