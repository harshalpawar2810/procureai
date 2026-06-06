// ============================================================
// pages/NewProcurement.jsx
// ============================================================

import React, { useState } from 'react';
import { useStore } from '../hooks/useStore.jsx';
import { useToast } from '../hooks/useToast.jsx';

const CATEGORIES = [
  'Office Supplies', 'IT Equipment', 'Furniture',
  'Raw Materials', 'Services', 'Marketing', 'Other',
];

export default function NewProcurement({ navigate }) {
  const { createProcurement } = useStore();
  const toast = useToast();
  const [form, setForm] = useState({
    item: '', category: 'Office Supplies', qty: '',
    budget: '', region: '', deadline: '', specs: '',
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function submit() {
    const { item, qty, budget, region, deadline } = form;
    if (!item.trim() || !qty || !budget || !region.trim() || !deadline) {
      toast('Please fill in all required fields', 'error');
      return;
    }
    const proc = createProcurement(form);
    toast('Procurement created! Starting vendor discovery...', 'success');
    navigate('procurement', proc.id, { startDiscovery: true });
  }

  // Default deadline = 7 days from today
  const defaultDeadline = new Date(Date.now() + 7 * 864e5).toISOString().split('T')[0];

  return (
    <div>
      <div className="topbar">
        <span className="topbar-title">New Procurement</span>
        <div className="topbar-actions">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('dashboard')}>
            ← Back
          </button>
        </div>
      </div>

      <div className="page-content fade-in" style={{ maxWidth: 700 }}>
        <div style={{ marginBottom: 24 }}>
          <h2 className="text-serif" style={{ fontSize: 26, marginBottom: 4 }}>
            What do you need to procure?
          </h2>
          <p className="text-muted">
            Fill in the details below. AI will discover vendors, draft RFQ emails,
            and generate a ranked comparison report — all automatically.
          </p>
        </div>

        <div className="card">
          <div className="form-grid">

            <div className="form-group col-span-2">
              <label className="form-label">What do you need to buy? *</label>
              <input
                className="input"
                value={form.item}
                onChange={set('item')}
                placeholder="e.g. Ergonomic office chairs, Laptop batteries, Steel pipes..."
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category *</label>
              <select className="input" value={form.category} onChange={set('category')}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Quantity (units) *</label>
              <input
                className="input"
                type="number"
                min="1"
                value={form.qty}
                onChange={set('qty')}
                placeholder="e.g. 50"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Budget ceiling (₹) *</label>
              <input
                className="input"
                type="number"
                min="0"
                value={form.budget}
                onChange={set('budget')}
                placeholder="e.g. 200000"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Delivery region / city *</label>
              <input
                className="input"
                value={form.region}
                onChange={set('region')}
                placeholder="e.g. Mumbai, Bengaluru, Delhi NCR"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Quote deadline *</label>
              <input
                className="input"
                type="date"
                value={form.deadline || defaultDeadline}
                onChange={set('deadline')}
                min={new Date().toISOString().split('T')[0]}
              />
              <span className="form-hint">Vendors must respond by this date</span>
            </div>

            <div className="form-group col-span-2">
              <label className="form-label">
                Additional specifications{' '}
                <span style={{ fontWeight: 400, color: 'var(--ink-4)' }}>(optional)</span>
              </label>
              <textarea
                className="input"
                value={form.specs}
                onChange={set('specs')}
                placeholder="Brand preferences, certifications required, quality standards, delivery constraints, packaging requirements..."
              />
            </div>
          </div>

          <div className="divider" />

          <div className="flex justify-between items-center">
            <p className="text-muted" style={{ fontSize: 12 }}>
              * Required fields
            </p>
            <div className="flex gap-2">
              <button className="btn btn-ghost" onClick={() => navigate('dashboard')}>
                Cancel
              </button>
              <button className="btn btn-primary btn-lg" onClick={submit}>
                Create & Discover Vendors →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
