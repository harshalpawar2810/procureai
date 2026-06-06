// ============================================================
// pages/Reports.jsx
// ============================================================

import React from 'react';
import { useStore } from '../hooks/useStore.jsx';

export default function Reports({ navigate }) {
  const { state } = useStore();
  const withReports = state.procurements
    .filter((p) => p.report)
    .sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <div>
      <div className="topbar">
        <span className="topbar-title">AI Reports</span>
      </div>

      <div className="page-content fade-in">
        {withReports.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon">◎</div>
              <div className="empty-title">No reports yet</div>
              <div className="empty-sub">
                Complete a procurement with 2+ quotes to generate your
                first AI analysis report.
              </div>
              <button
                className="btn btn-secondary"
                style={{ marginTop: 14 }}
                onClick={() => navigate('new')}
              >
                Start a procurement →
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {withReports.map((p) => {
              const r = p.report;
              const quotes = p.quotes.map((q) => {
                const v = p.vendors.find((v) => v.id === q.vendorId);
                return { ...q, vendorName: v ? v.name : q.vendorId };
              }).sort((a, b) => Number(a.price) - Number(b.price));

              return (
                <div className="card" key={p.id}>
                  <div className="card-header">
                    <div>
                      <div className="card-title">{p.item}</div>
                      <div className="card-subtitle">
                        {p.qty} units · {p.region} · {quotes.length} vendors compared ·{' '}
                        Budget ₹{Number(p.budget).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => navigate('procurement', p.id)}
                    >
                      View full →
                    </button>
                  </div>

                  <div className="winner-banner" style={{ marginBottom: 14 }}>
                    <div className="winner-trophy">🏆</div>
                    <div>
                      <div className="winner-vendor-name">{r.winner}</div>
                      <div className="winner-reason">{r.reasoning}</div>
                      {r.savings && (
                        <span className="badge badge-green" style={{ marginTop: 6 }}>
                          💰 {r.savings}
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {quotes.map((q) => (
                      <div
                        key={q.vendorId}
                        style={{
                          background: q.vendorName === r.winner
                            ? 'var(--green-light)' : 'var(--surface-2)',
                          border: `1px solid ${q.vendorName === r.winner
                            ? 'var(--green)' : 'var(--surface-3)'}`,
                          borderRadius: 8,
                          padding: '7px 12px',
                          fontSize: 12,
                        }}
                      >
                        <span style={{ fontWeight: 500 }}>
                          {q.vendorName === r.winner ? '🏆 ' : ''}
                          {q.vendorName}
                        </span>
                        {' '}
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            color: 'var(--ink-3)',
                          }}
                        >
                          ₹{Number(q.price).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
