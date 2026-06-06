// ============================================================
// components/steps/StepEmails.jsx
// Step 2: Review AI-drafted RFQ emails before sending
// ============================================================

import React, { useState } from 'react';
import { useToast } from '../../hooks/useToast.jsx';

export default function StepEmails({ proc, onMarkSent }) {
  const toast = useToast();
  const vendors = proc.vendors.filter((v) => v.approved !== false);
  const [expanded, setExpanded] = useState(vendors[0]?.id ?? null);

  const allDrafted = vendors.every(
    (v) => proc.emailDrafts[v.id] && proc.emailDrafts[v.id] !== 'loading'
  );
  const isGenerating = vendors.some((v) => proc.emailDrafts[v.id] === 'loading');

  function copyEmail(v) {
    const draft = proc.emailDrafts[v.id];
    if (!draft || draft === 'loading') return;
    const text = `Subject: ${draft.subject}\n\n${draft.body}`;
    navigator.clipboard.writeText(text).then(() =>
      toast(`Email for ${v.name} copied to clipboard`, 'success')
    );
  }

  return (
    <div className="card slide-right">
      <div className="card-header">
        <div>
          <div className="card-title">RFQ Email Drafts</div>
          <div className="card-subtitle">
            Review each personalised email. Copy to send manually, or click{' '}
            <strong>Mark All Sent</strong> once you've sent them.
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isGenerating && (
            <span className="flex items-center gap-2 text-muted" style={{ fontSize: 12 }}>
              <span className="spinner" />
              Generating...
            </span>
          )}
          {allDrafted && !isGenerating && (
            <button className="btn btn-primary" onClick={onMarkSent}>
              ✓ Mark All Sent & Await Quotes →
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {vendors.map((v) => {
          const draft = proc.emailDrafts[v.id];
          const isLoading = draft === 'loading';
          const isReady = draft && draft !== 'loading';
          const isOpen = expanded === v.id;

          return (
            <div
              key={v.id}
              style={{
                border: '1px solid var(--surface-3)',
                borderRadius: 'var(--radius)',
                overflow: 'hidden',
                background: 'var(--white)',
              }}
            >
              {/* Header row */}
              <div
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '12px 16px', cursor: isReady ? 'pointer' : 'default',
                  background: isOpen ? 'var(--surface)' : 'var(--white)',
                  borderBottom: isOpen && isReady ? '1px solid var(--surface-3)' : 'none',
                }}
                onClick={() => isReady && setExpanded(isOpen ? null : v.id)}
              >
                <span style={{ fontSize: 16 }}>{v.emoji || '🏭'}</span>
                <span style={{ fontSize: 14, fontWeight: 500, flex: 1 }}>{v.name}</span>
                {isLoading && (
                  <span className="flex items-center gap-2">
                    <span className="spinner" />
                    <span className="badge badge-gray">Drafting...</span>
                  </span>
                )}
                {isReady && (
                  <>
                    <span className="badge badge-green">✓ Ready</span>
                    <span style={{ fontSize: 12, color: 'var(--ink-4)' }}>
                      {isOpen ? '▲' : '▼'}
                    </span>
                  </>
                )}
                {!draft && <span className="badge badge-gray">Pending</span>}
              </div>

              {/* Expanded email */}
              {isOpen && isReady && (
                <div style={{ padding: '14px 16px' }}>
                  <div className="email-preview-wrap">
                    <div className="email-subject-bar">
                      Subject: {draft.subject}
                    </div>
                    <div className="email-body">{draft.body}</div>
                  </div>
                  <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => copyEmail(v)}
                    >
                      📋 Copy email
                    </button>
                    <a
                      href={`mailto:?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}`}
                      className="btn btn-ghost btn-sm"
                      target="_blank"
                      rel="noreferrer"
                    >
                      ✉ Open in mail client
                    </a>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
