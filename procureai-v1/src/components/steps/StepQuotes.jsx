// ============================================================
// components/steps/StepQuotes.jsx
// Step 3: Enter vendor quotes manually
// ============================================================

import React, { useState } from 'react';
import { useToast } from '../../hooks/useToast.jsx';

function QuoteForm({ vendor, onAdd }) {
  const toast = useToast();
  const [fields, setFields] = useState({ price: '', delivery: '', payment: '', notes: '' });
  const set = (k) => (e) => setFields((f) => ({ ...f, [k]: e.target.value }));

  function submit() {
    if (!fields.price || !fields.delivery || !fields.payment) {
      toast('Please fill price, delivery, and payment terms', 'error');
      return;
    }
    onAdd({ vendorId: vendor.id, ...fields });
    setFields({ price: '', delivery: '', payment: '', notes: '' });
  }

  return (
    <div style={{ marginTop: 10 }}>
      <div className="form-grid form-grid-3" style={{ gap: 10 }}>
        <div className="form-group">
          <label className="form-label">Total price (₹) *</label>
          <input
            className="input"
            type="number"
            placeholder="e.g. 48000"
            value={fields.price}
            onChange={set('price')}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Delivery timeline *</label>
          <input
            className="input"
            placeholder="e.g. 5–7 days"
            value={fields.delivery}
            onChange={set('delivery')}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Payment terms *</label>
          <input
            className="input"
            placeholder="e.g. Net 30, 50% advance"
            value={fields.payment}
            onChange={set('payment')}
          />
        </div>
      </div>
      <div className="form-group" style={{ marginTop: 10 }}>
        <label className="form-label">Notes / special terms</label>
        <input
          className="input"
          placeholder="Warranty, installation included, GST extra..."
          value={fields.notes}
          onChange={set('notes')}
        />
      </div>
      <button className="btn btn-secondary btn-sm" style={{ marginTop: 10 }} onClick={submit}>
        + Save this quote
      </button>
    </div>
  );
}

function QuoteDisplay({ quote, onRemove }) {
  return (
    <div
      style={{
        display: 'flex', alignItems: 'center', gap: 16,
        fontSize: 13, color: 'var(--ink-2)', flexWrap: 'wrap',
      }}
    >
      <span>
        <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 14 }}>
          ₹{Number(quote.price).toLocaleString('en-IN')}
        </strong>
      </span>
      <span>🚚 {quote.delivery}</span>
      <span>💳 {quote.payment}</span>
      {quote.notes && <span style={{ color: 'var(--ink-4)' }}>{quote.notes}</span>}
      <button className="btn btn-danger btn-xs" onClick={onRemove}>
        Remove
      </button>
    </div>
  );
}

export default function StepQuotes({ proc, onAddQuote, onRemoveQuote, onGenerate, isGenerating }) {
  const approvedVendors = proc.vendors.filter((v) => v.approved !== false);

  return (
    <div className="card slide-right">
      <div className="card-header">
        <div>
          <div className="card-title">Collect vendor quotes</div>
          <div className="card-subtitle">
            Enter quotes as vendors respond to your RFQs.
            You need at least 2 quotes to generate the AI report.
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isGenerating && <span className="spinner" />}
          <button
            className="btn btn-primary"
            disabled={proc.quotes.length < 2 || isGenerating}
            onClick={onGenerate}
          >
            {isGenerating
              ? 'Analysing...'
              : `✦ Generate AI Report (${proc.quotes.length} quotes)`}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {approvedVendors.map((v) => {
          const quote = proc.quotes.find((q) => q.vendorId === v.id);
          return (
            <div
              key={v.id}
              className={`quote-entry-block ${quote ? 'has-quote' : ''}`}
            >
              <div className="quote-entry-head">
                <div className="quote-entry-vendor">
                  <span>{v.emoji || '🏭'}</span>
                  <span>{v.name}</span>
                </div>
                <span className={`badge ${quote ? 'badge-green' : 'badge-gray'}`}>
                  {quote ? '✓ Quote entered' : 'Awaiting quote'}
                </span>
              </div>

              {quote ? (
                <QuoteDisplay
                  quote={quote}
                  onRemove={() => onRemoveQuote(v.id)}
                />
              ) : (
                <QuoteForm
                  vendor={v}
                  onAdd={onAddQuote}
                />
              )}
            </div>
          );
        })}
      </div>

      {proc.quotes.length < 2 && (
        <p
          className="text-muted"
          style={{ textAlign: 'center', fontSize: 12, marginTop: 12 }}
        >
          {proc.quotes.length === 0
            ? 'Enter quotes from 2 or more vendors to unlock the AI report'
            : 'Enter one more quote to unlock the AI report'}
        </p>
      )}
    </div>
  );
}
