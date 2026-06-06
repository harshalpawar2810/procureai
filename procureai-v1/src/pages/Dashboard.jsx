// ============================================================
// pages/Dashboard.jsx
// ============================================================

import React from 'react';
import { useStore } from '../hooks/useStore.jsx';

const STATUS_LABEL = {
  draft: 'Draft', vendors: 'Vendors Found',
  emails: 'RFQs Sent', quotes: 'Quotes In', complete: 'Complete',
};
const STATUS_BADGE = {
  draft: 'badge-gray', vendors: 'badge-blue',
  emails: 'badge-amber', quotes: 'badge-amber', complete: 'badge-green',
};
const CAT_ICON = {
  'Office Supplies': '🖊', 'IT Equipment': '💻', 'Furniture': '🪑',
  'Raw Materials': '🔧', 'Services': '⚙️', 'Marketing': '📢',
};

export default function Dashboard({ navigate }) {
  const { state } = useStore();
  const procs = state.procurements;
  const active   = procs.filter((p) => p.status !== 'complete' && p.status !== 'draft').length;
  const complete = procs.filter((p) => p.status === 'complete').length;
  const drafts   = procs.filter((p) => p.status === 'draft').length;
  const recent   = [...procs].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 6);
  const latestReport = procs.filter((p) => p.report)
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];

  return (
    <div>
      {/* Topbar */}
      <div className="topbar">
        <span className="topbar-title">Dashboard</span>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={() => navigate('new')}>
            + New Procurement
          </button>
        </div>
      </div>

      <div className="page-content fade-in">
        {/* Headline */}
        <div style={{ marginBottom: 24 }}>
          <h1 className="text-serif" style={{ fontSize: 30, marginBottom: 4, lineHeight: 1.1 }}>
            Good day.
          </h1>
          <p className="text-muted">Here's your procurement workspace at a glance.</p>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{procs.length}</div>
            <div className="stat-label">Total</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{active}</div>
            <div className="stat-label">In Progress</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{complete}</div>
            <div className="stat-label">Completed</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{drafts}</div>
            <div className="stat-label">Drafts</div>
          </div>
        </div>

        {/* Empty state */}
        {procs.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon">◈</div>
              <div className="empty-title">No procurements yet</div>
              <div className="empty-sub">
                Create your first procurement. AI will discover vendors, draft RFQs,
                collect quotes, and generate a comparison report — automatically.
              </div>
              <button
                className="btn btn-primary"
                style={{ marginTop: 16 }}
                onClick={() => navigate('new')}
              >
                + Create first procurement
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Recent list */}
            <div className="card" style={{ marginBottom: 14 }}>
              <div className="card-header">
                <div>
                  <div className="card-title">Recent procurements</div>
                  <div className="card-subtitle">Click any row to continue where you left off</div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => navigate('procurements')}>
                  View all →
                </button>
              </div>
              <div className="proc-list">
                {recent.map((p) => (
                  <div
                    key={p.id}
                    className="proc-row"
                    onClick={() => navigate('procurement', p.id)}
                  >
                    <div className="proc-icon-wrap">
                      {CAT_ICON[p.category] || '📦'}
                    </div>
                    <div className="proc-row-info">
                      <div className="proc-row-name">{p.item}</div>
                      <div className="proc-row-meta">
                        {p.qty} units · ₹{Number(p.budget).toLocaleString('en-IN')} · {p.region} · Deadline: {p.deadline}
                      </div>
                    </div>
                    <span className={`badge ${STATUS_BADGE[p.status]}`}>
                      {STATUS_LABEL[p.status]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Latest report teaser */}
            {latestReport && (
              <div className="card" style={{ borderColor: 'var(--green)' }}>
                <div className="card-header">
                  <div className="card-title">Latest AI Report</div>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => navigate('procurement', latestReport.id)}
                  >
                    View full →
                  </button>
                </div>
                <div className="winner-banner">
                  <div className="winner-trophy">🏆</div>
                  <div>
                    <div className="winner-vendor-name">{latestReport.report.winner}</div>
                    <div className="winner-reason">
                      {latestReport.item} · {latestReport.report.reasoning}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
