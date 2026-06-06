// ============================================================
// pages/Procurements.jsx
// ============================================================

import React from 'react';
import { useStore } from '../hooks/useStore.jsx';
import { useToast } from '../hooks/useToast.jsx';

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

export default function Procurements({ navigate }) {
  const { state, removeProcurement } = useStore();
  const toast = useToast();
  const procs = [...state.procurements].sort((a, b) => b.updatedAt - a.updatedAt);

  function handleDelete(e, id) {
    e.stopPropagation();
    if (!window.confirm('Delete this procurement? This cannot be undone.')) return;
    removeProcurement(id);
    toast('Procurement deleted', 'info');
  }

  return (
    <div>
      <div className="topbar">
        <span className="topbar-title">All Procurements</span>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={() => navigate('new')}>
            + New
          </button>
        </div>
      </div>

      <div className="page-content fade-in">
        {procs.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon">◈</div>
              <div className="empty-title">No procurements yet</div>
              <div className="empty-sub">
                Start your first procurement to see it here.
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
          <div className="proc-list">
            {procs.map((p) => (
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
                    {p.qty} units · ₹{Number(p.budget).toLocaleString('en-IN')} ·{' '}
                    {p.region} · Deadline: {p.deadline}
                    {p.vendors.length > 0 && ` · ${p.vendors.filter(v => v.approved !== false).length} vendors`}
                    {p.quotes.length > 0 && ` · ${p.quotes.length} quotes`}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge ${STATUS_BADGE[p.status]}`}>
                    {STATUS_LABEL[p.status]}
                  </span>
                  <button
                    className="btn btn-danger btn-xs"
                    onClick={(e) => handleDelete(e, p.id)}
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
