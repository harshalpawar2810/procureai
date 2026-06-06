// ============================================================
// components/ProgressBar.jsx
// ============================================================

import React from 'react';

const STEPS = ['Request', 'Vendors', 'RFQ Emails', 'Quotes', 'Report'];
const STATUS_INDEX = { draft: 0, vendors: 1, emails: 2, quotes: 3, complete: 4 };

export default function ProgressBar({ status }) {
  const current = STATUS_INDEX[status] ?? 0;

  return (
    <div className="progress-bar">
      {STEPS.map((step, i) => {
        const state = i < current ? 'done' : i === current ? 'active' : 'todo';
        return (
          <React.Fragment key={step}>
            <div className="progress-step">
              <div className={`progress-step-dot ${state}`}>
                {i < current ? '✓' : i + 1}
              </div>
              <span className={`progress-step-label ${state}`}>{step}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`progress-line ${i < current ? 'done' : ''}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
