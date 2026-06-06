// ============================================================
// components/steps/StepVendors.jsx
// Step 1: Review & approve vendor shortlist
// ============================================================

import React from 'react';

function renderStars(rating) {
  const full  = Math.round(rating);
  const empty = 5 - full;
  return '★'.repeat(full) + '☆'.repeat(empty);
}

function scoreClass(score) {
  if (score >= 75) return 'score-high';
  if (score >= 50) return 'score-med';
  return 'score-low';
}

export default function StepVendors({ proc, onToggle, onProceed }) {
  const approved = proc.vendors.filter((v) => v.approved !== false);

  if (!proc.vendors.length) {
    return (
      <div className="card">
        <div className="empty-state">
          <div className="spinner spinner-lg" />
          <div className="empty-title" style={{ marginTop: 14 }}>
            Discovering vendors...
          </div>
          <div className="empty-sub">
            AI is searching for {proc.item} suppliers in {proc.region}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card slide-right">
      <div className="card-header">
        <div>
          <div className="card-title">
            Vendor shortlist — {proc.vendors.length} found
          </div>
          <div className="card-subtitle">
            Filtered by rating ≥ 3.0 and positive reviews.
            Toggle to include or exclude any vendor.
          </div>
        </div>
        <button
          className="btn btn-primary"
          disabled={approved.length === 0}
          onClick={onProceed}
        >
          Draft RFQ Emails ({approved.length}) →
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {proc.vendors.map((v) => {
          const isApproved = v.approved !== false;
          return (
            <div
              key={v.id}
              className={`vendor-card ${isApproved ? 'approved' : 'rejected'}`}
            >
              <div className="vendor-avatar">{v.emoji || '🏭'}</div>

              <div className="vendor-info">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="vendor-name">{v.name}</span>
                  <span className={`score-chip ${scoreClass(v.score)}`}>
                    Score {v.score}
                  </span>
                  {!isApproved && (
                    <span className="badge badge-red" style={{ fontSize: 10 }}>
                      Filtered out
                    </span>
                  )}
                </div>

                <div className="vendor-meta">
                  <span className="stars">{renderStars(v.rating)}</span>
                  <span>{v.rating}/5</span>
                  <span>·</span>
                  <span>{v.location}</span>
                  <span>·</span>
                  <span>{v.category}</span>
                </div>

                <div className="vendor-review">"{v.review}"</div>

                {v.reason && (
                  <div style={{ fontSize: 11, color: 'var(--ink-4)', marginTop: 4 }}>
                    {isApproved ? '✓' : '✕'} {v.reason}
                  </div>
                )}
              </div>

              <button
                className={`toggle-btn ${isApproved ? 'on' : 'off'}`}
                title={isApproved ? 'Exclude vendor' : 'Include vendor'}
                onClick={() => onToggle(v.id)}
              >
                {isApproved ? '✓' : '✕'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
