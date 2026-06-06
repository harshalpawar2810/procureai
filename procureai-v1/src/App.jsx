// ============================================================
// App.jsx — Root component with simple client-side routing
// ============================================================

import React, { useState } from 'react';
import { StoreProvider } from './hooks/useStore.jsx';
import { ToastProvider } from './hooks/useToast.jsx';
import Sidebar          from './components/Sidebar.jsx';
import Dashboard        from './pages/Dashboard.jsx';
import NewProcurement   from './pages/NewProcurement.jsx';
import ProcurementDetail from './pages/ProcurementDetail.jsx';
import Procurements     from './pages/Procurements.jsx';
import Reports          from './pages/Reports.jsx';

// Simple router state: { page, procId, opts }
function useRouter() {
  const [route, setRoute] = useState({ page: 'dashboard', procId: null, opts: {} });

  function navigate(page, procId = null, opts = {}) {
    setRoute({ page, procId, opts });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return { route, navigate };
}

function AppInner() {
  const { route, navigate } = useRouter();
  const { page, procId, opts } = route;

  function renderPage() {
    switch (page) {
      case 'dashboard':
        return <Dashboard navigate={navigate} />;
      case 'new':
        return <NewProcurement navigate={navigate} />;
      case 'procurement':
        return (
          <ProcurementDetail
            procId={procId}
            navigate={navigate}
            startDiscovery={opts.startDiscovery}
          />
        );
      case 'procurements':
        return <Procurements navigate={navigate} />;
      case 'reports':
        return <Reports navigate={navigate} />;
      default:
        return <Dashboard navigate={navigate} />;
    }
  }

  return (
    <div className="app-layout">
      <Sidebar currentPage={page} navigate={navigate} />
      <div className="main-area">
        {renderPage()}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <ToastProvider>
        <AppInner />
      </ToastProvider>
    </StoreProvider>
  );
}
