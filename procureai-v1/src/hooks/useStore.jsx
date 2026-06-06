// ============================================================
// hooks/useStore.jsx
// Global app state via React Context
// ============================================================

import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  loadState,
  saveState,
  createNewProcurement,
  upsertProcurement,
  deleteProcurement,
  getProcurement,
} from '../utils/storage.js';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState(() => loadState());

  // Persist + update together
  const commit = useCallback((updater) => {
    setState((prev) => {
      const next = { ...prev };
      updater(next);
      saveState(next);
      return { ...next };
    });
  }, []);

  // ── Actions ─────────────────────────────────────────────────

  const createProcurement = useCallback((fields) => {
    let created;
    commit((s) => {
      created = createNewProcurement(s, fields);
    });
    return created;
  }, [commit]);

  const updateProcurement = useCallback((proc) => {
    commit((s) => upsertProcurement(s, proc));
  }, [commit]);

  const removeProcurement = useCallback((id) => {
    commit((s) => deleteProcurement(s, id));
  }, [commit]);

  const getProcById = useCallback(
    (id) => getProcurement(state, id),
    [state]
  );

  return (
    <StoreContext.Provider value={{
      state,
      createProcurement,
      updateProcurement,
      removeProcurement,
      getProcById,
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
