// ============================================================
// pages/ProcurementDetail.jsx
// Orchestrates all 5 steps: draft → vendors → emails → quotes → report
// ============================================================

import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../hooks/useStore.jsx';
import { useToast } from '../hooks/useToast.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import StepVendors from '../components/steps/StepVendors.jsx';
import StepEmails  from '../components/steps/StepEmails.jsx';
import StepQuotes  from '../components/steps/StepQuotes.jsx';
import StepReport  from '../components/steps/StepReport.jsx';
import {
  runDiscoveryAgent,
  runRFQDraftingAgent,
  runAnalysisAgent,
} from '../utils/claude.js';

const STATUS_LABEL = {
  draft: 'Draft', vendors: 'Vendors Found',
  emails: 'RFQs Sent', quotes: 'Quotes In', complete: 'Complete',
};
const STATUS_BADGE = {
  draft: 'badge-gray', vendors: 'badge-blue',
  emails: 'badge-amber', quotes: 'badge-amber', complete: 'badge-green',
};

export default function ProcurementDetail({ procId, navigate, startDiscovery }) {
  const { getProcById, updateProcurement } = useStore();
  const toast = useToast();
  const [tick, setTick] = useState(0); // force re-render after mutations
  const discoveryRan = useRef(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  // Get fresh proc on every render
  const proc = getProcById(procId);

  // Re-render helper
  const refresh = () => setTick((t) => t + 1);

  // ── AGENT 1: Discovery ─────────────────────────────────────
  useEffect(() => {
    if (!proc) return;
    if (proc.status !== 'draft') return;
    if (discoveryRan.current) return;
    discoveryRan.current = true;
    runDiscovery();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proc?.id]);

  async function runDiscovery() {
    try {
      const vendors = await runDiscoveryAgent(proc);
      const updated = {
        ...getProcById(procId),
        vendors: Array.isArray(vendors) ? vendors : vendors.vendors ?? [],
        status: 'vendors',
      };
      updateProcurement(updated);
      toast(`Found ${updated.vendors.length} vendors for ${proc.item}`, 'success');
      refresh();
    } catch (e) {
      toast('Vendor discovery failed. Check API key.', 'error');
      console.error('[Discovery]', e);
      const updated = { ...getProcById(procId), vendors: [], status: 'vendors' };
      updateProcurement(updated);
      refresh();
    }
  }

  // ── Toggle vendor ──────────────────────────────────────────
  function toggleVendor(vendorId) {
    const fresh = getProcById(procId);
    const updated = {
      ...fresh,
      vendors: fresh.vendors.map((v) =>
        v.id === vendorId ? { ...v, approved: v.approved === false ? true : false } : v
      ),
    };
    updateProcurement(updated);
    refresh();
  }

  // ── AGENT 2: RFQ Drafting ──────────────────────────────────
  async function proceedToEmails() {
    const fresh = getProcById(procId);
    const approved = fresh.vendors.filter((v) => v.approved !== false);
    if (!approved.length) { toast('Select at least one vendor', 'error'); return; }

    // Set all to loading
    const drafts = {};
    approved.forEach((v) => { drafts[v.id] = 'loading'; });
    updateProcurement({ ...fresh, status: 'emails', emailDrafts: drafts });
    refresh();

    // Draft one-by-one
    for (const vendor of approved) {
      try {
        const draft = await runRFQDraftingAgent(getProcById(procId), vendor);
        const f2 = getProcById(procId);
        updateProcurement({
          ...f2,
          emailDrafts: { ...f2.emailDrafts, [vendor.id]: draft },
        });
        refresh();
      } catch {
        const f2 = getProcById(procId);
        updateProcurement({
          ...f2,
          emailDrafts: {
            ...f2.emailDrafts,
            [vendor.id]: {
              subject: `RFQ: ${proc.item} — ${proc.qty} units`,
              body: `Dear ${vendor.name} Team,\n\nWe are sourcing ${proc.qty} units of ${proc.item} for delivery to ${proc.region}.\n\nPlease send your best quotation by ${proc.deadline}.\n\nRegards,\nProcurement Team`,
            },
          },
        });
        refresh();
      }
    }
    toast('All RFQ emails drafted! Review before sending.', 'success');
  }

  // ── Mark emails sent ───────────────────────────────────────
  function markSent() {
    const fresh = getProcById(procId);
    updateProcurement({ ...fresh, status: 'quotes' });
    toast('RFQs marked as sent. Now collect vendor quotes.', 'success');
    refresh();
  }

  // ── Add / remove quotes ────────────────────────────────────
  function addQuote(quote) {
    const fresh = getProcById(procId);
    const quotes = fresh.quotes.filter((q) => q.vendorId !== quote.vendorId);
    quotes.push(quote);
    updateProcurement({ ...fresh, quotes });
    toast('Quote saved', 'success');
    refresh();
  }

  function removeQuote(vendorId) {
    const fresh = getProcById(procId);
    updateProcurement({ ...fresh, quotes: fresh.quotes.filter((q) => q.vendorId !== vendorId) });
    refresh();
  }

  // ── AGENT 3: Analysis ──────────────────────────────────────
  async function generateReport() {
    const fresh = getProcById(procId);
    if (fresh.quotes.length < 2) { toast('Need at least 2 quotes', 'error'); return; }

    setIsGeneratingReport(true);
    updateProcurement({ ...fresh, status: 'complete', report: null });
    refresh();

    try {
      const enriched = fresh.quotes.map((q) => {
        const v = fresh.vendors.find((v) => v.id === q.vendorId);
        return {
          vendor: v ? v.name : q.vendorId,
          price: q.price, delivery: q.delivery,
          payment: q.payment, notes: q.notes,
          rating: v ? v.rating : 3,
        };
      });

      const report = await runAnalysisAgent(fresh, enriched);
      const f2 = getProcById(procId);
      updateProcurement({ ...f2, report });
      toast('AI report generated!', 'success');
    } catch (e) {
      toast('Report generation failed.', 'error');
      console.error('[Analysis]', e);
      const f2 = getProcById(procId);
      updateProcurement({ ...f2, status: 'quotes' });
    } finally {
      setIsGeneratingReport(false);
      refresh();
    }
  }

  if (!proc) {
    return (
      <div>
        <div className="topbar"><span className="topbar-title">Not found</span></div>
        <div className="page-content">
          <p className="text-muted">Procurement not found.</p>
          <button className="btn btn-ghost btn-sm mt-4" onClick={() => navigate('procurements')}>
            ← Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Topbar */}
      <div className="topbar">
        <span className="topbar-title">{proc.item}</span>
        <div className="topbar-actions">
          <span className={`badge ${STATUS_BADGE[proc.status]}`}>
            {STATUS_LABEL[proc.status]}
          </span>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('procurements')}>
            ← All
          </button>
        </div>
      </div>

      <div className="page-content fade-in">
        {/* Meta */}
        <p className="text-muted" style={{ marginBottom: 14 }}>
          {proc.qty} units ·{' '}
          ₹{Number(proc.budget).toLocaleString('en-IN')} budget ·{' '}
          {proc.region} ·{' '}
          Deadline: {proc.deadline}
        </p>

        {/* Progress */}
        <ProgressBar status={proc.status} />

        {/* Step content */}
        {(proc.status === 'draft' || proc.status === 'vendors') && (
          <StepVendors
            proc={proc}
            onToggle={toggleVendor}
            onProceed={proceedToEmails}
          />
        )}

        {proc.status === 'emails' && (
          <StepEmails proc={proc} onMarkSent={markSent} />
        )}

        {proc.status === 'quotes' && (
          <StepQuotes
            proc={proc}
            onAddQuote={addQuote}
            onRemoveQuote={removeQuote}
            onGenerate={generateReport}
            isGenerating={isGeneratingReport}
          />
        )}

        {proc.status === 'complete' && (
          <StepReport proc={proc} />
        )}
      </div>
    </div>
  );
}
