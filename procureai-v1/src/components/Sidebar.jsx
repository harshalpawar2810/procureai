// ============================================================
// components/Sidebar.jsx
// ============================================================

import React from 'react';
import { useStore } from '../hooks/useStore.jsx';

export default function Sidebar({ currentPage, navigate }) {
  const { state } = useStore();
  const count = state.procurements.length;
  const reports = state.procurements.filter((p) => p.report).length;

  const items = [
    { id: 'dashboard', icon: '⬡', label: 'Dashboard' },
    { id: 'new',       icon: '+', label: 'New Procurement' },
  ];
  const activeItems = [
    { id: 'procurements', icon: '◈', label: 'All Procurements', badge: count > 0 ? count : null },
    { id: 'reports',      icon: '◎', label: 'AI Reports',       badge: reports > 0 ? reports : null },
  ];

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-mark">
          <div className="logo-mark-icon">P</div>
          ProcureAI
        </div>
        <div className="logo-sub">Agentic Procurement OS</div>
      </div>

      {/* Nav */}
      <div className="sidebar-section">
        <div className="sidebar-section-label">Workspace</div>
        {items.map((item) => (
          <div
            key={item.id}
            className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
            onClick={() => navigate(item.id)}
          >
            <span className="nav-item-icon">{item.icon}</span>
            {item.label}
          </div>
        ))}
      </div>

      <div className="sidebar-section" style={{ marginTop: 4 }}>
        <div className="sidebar-section-label">Active</div>
        {activeItems.map((item) => (
          <div
            key={item.id}
            className={`nav-item ${currentPage === item.id || currentPage === 'procurement' && item.id === 'procurements' ? 'active' : ''}`}
            onClick={() => navigate(item.id)}
          >
            <span className="nav-item-icon">{item.icon}</span>
            {item.label}
            {item.badge != null && (
              <span className="nav-badge">{item.badge}</span>
            )}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-version">
          <span style={{ fontWeight: 500, color: 'var(--ink-3)' }}>V1 — MVP Build</span>
          <span>Claude-powered · E2E flow</span>
        </div>
      </div>
    </aside>
  );
}
