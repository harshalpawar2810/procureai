// ============================================================
// components/steps/StepReport.jsx
// Step 4: AI-generated procurement report
// ============================================================

import React, { useEffect, useState } from 'react';
import { useToast } from '../../hooks/useToast.jsx';

function BarChart({ quotes, winner }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setTimeout(() => setMounted(true), 100); }, []);

  const max = Math.max(...quotes.map((q) => Number(q.price)));

  return (
    <div className="bar-chart">
      {quotes.map((q) => {
        const isWinner = q.vendorName === winner;
        const pct = Math.round((Number(q.price) / max) * 88) + 12;
        return (
          <div key={q.vendorId} className="bar-row">
            <div className="bar-row-label">
              {isWinner && '🏆 '}
              {q.vendorName}
            </div>
            <div className="bar-track">
              <div
                className={`bar-fill ${isWinner ? 'is-winner' : 'not-winner'}`}
                style={{ width: mounted ? `${pct}%` : '0%' }}
              />
            </div>
            <div className="bar-row-value">
              ₹{Number(q.price).toLocaleString('en-IN')}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function StepReport({ proc }) {
  const toast = useToast();
  const r = proc.report;

  if (!r) {
    return (
      <div className="card">
        <div className="empty-state">
          <div className="spinner spinner-lg" />
          <div className="empty-title" style={{ marginTop: 14 }}>
            Generating AI report...
          </div>
          <div className="empty-sub">
            Analysing quotes, scoring vendors, and writing your recommendation
          </div>
        </div>
      </div>
    );
  }

  // Enrich quotes with vendor names
  const enriched = proc.quotes
    .map((q) => {
      const v = proc.vendors.find((v) => v.id === q.vendorId);
      return { ...q, vendorName: v ? v.name : q.vendorId, emoji: v ? v.emoji : '🏭' };
    })
    .sort((a, b) => Number(a.price) - Number(b.price));

  function copyReport() {
    const lines = [
      `PROCUREMENT REPORT — ${proc.item}`,
      `${proc.qty} units · ₹${Number(proc.budget).toLocaleString('en-IN')} budget · ${proc.region}`,
      '',
      `RECOMMENDED VENDOR: ${r.winner}`,
      `Reasoning: ${r.reasoning}`,
      '',
      `ANALYSIS:`,
      r.summary,
      '',
      `PRICE COMPARISON:`,
      ...enriched.map((q) => `  ${q.vendorName}: ₹${Number(q.price).toLocaleString('en-IN')} | ${q.delivery} | ${q.payment}`),
      '',
      `RISK FLAGS:`,
      ...(r.risks || []).map((risk) => `  ⚠ ${risk}`),
    ];
    navigator.clipboard.writeText(lines.join('\n')).then(() =>
      toast('Report copied to clipboard', 'success')
    );
  }

  return (
    <div className="fade-in">
      {/* Winner banner */}
      <div className="winner-banner" style={{ marginBottom: 14 }}>
        <div className="winner-trophy">🏆</div>
        <div>
          <div className="winner-vendor-name">{r.winner}</div>
          <div className="winner-reason">{r.reasoning}</div>
          {r.savings && (
            <div style={{ marginTop: 6 }}>
              <span className="badge badge-green">💰 {r.savings}</span>
            </div>
          )}
        </div>
      </div>

      {/* Analysis */}
      <div className="card" style={{ marginBottom: 14 }}>
        <div className="report-label">AI Analysis</div>
        <p style={{ fontSize: 14, color: 'var(--ink-2)', lineHeight: 1.8 }}>
          {r.summary}
        </p>
      </div>

      {/* Bar chart */}
      <div className="card" style={{ marginBottom: 14 }}>
        <div className="report-label">Price comparison</div>
        <BarChart quotes={enriched} winner={r.winner} />
      </div>

      {/* Comparison table */}
      <div className="card" style={{ marginBottom: 14 }}>
        <div className="report-label">Full comparison</div>
        <div style={{ overflowX: 'auto' }}>
          <table className="quote-table">
            <thead>
              <tr>
                <th>Vendor</th>
                <th>Price</th>
                <th>Delivery</th>
                <th>Payment terms</th>
                <th>Notes</th>
                <th>Verdict</th>
              </tr>
            </thead>
            <tbody>
              {enriched.map((q) => (
                <tr key={q.vendorId} className={q.vendorName === r.winner ? 'winner-row' : ''}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span>{q.emoji}</span>
                      <strong>{q.vendorName}</strong>
                    </div>
                  </td>
                  <td className="mono-cell">₹{Number(q.price).toLocaleString('en-IN')}</td>
                  <td>{q.delivery}</td>
                  <td>{q.payment}</td>
                  <td style={{ color: 'var(--ink-4)' }}>{q.notes || '—'}</td>
                  <td>
                    {q.vendorName === r.winner
                      ? <span className="badge badge-green">✓ Winner</span>
                      : <span className="badge badge-gray">Not selected</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Scores */}
      {r.scores && Object.keys(r.scores).length > 0 && (
        <div className="card" style={{ marginBottom: 14 }}>
          <div className="report-label">Vendor scores</div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {Object.entries(r.scores)
              .sort(([, a], [, b]) => b - a)
              .map(([name, score]) => (
                <div
                  key={name}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    background: name === r.winner ? 'var(--green-light)' : 'var(--surface-2)',
                    borderRadius: 8, padding: '8px 12px',
                    border: `1px solid ${name === r.winner ? 'var(--green)' : 'var(--surface-3)'}`,
                  }}
                >
                  <span style={{ fontSize: 13, color: 'var(--ink-2)' }}>{name}</span>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 600,
                      color: name === r.winner ? 'var(--green)' : 'var(--ink)',
                    }}
                  >
                    {score}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Risks */}
      <div className="card" style={{ marginBottom: 14 }}>
        <div className="report-label">Risk flags</div>
        {r.risks && r.risks.length > 0 ? (
          r.risks.map((risk, i) => (
            <div key={i} className="risk-flag">
              <span className="risk-icon">⚠</span>
              <span>{risk}</span>
            </div>
          ))
        ) : (
          <p className="text-muted">No significant risks identified.</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button className="btn btn-primary" onClick={copyReport}>
          📋 Copy report
        </button>
        <button className="btn btn-secondary" onClick={() => window.print()}>
          🖨 Print / Export PDF
        </button>
      </div>
    </div>
  );
}
