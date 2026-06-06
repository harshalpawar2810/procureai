// ============================================================
// utils/claude.js
// All Anthropic API calls for ProcureAI V1
// Three agents: Discovery · RFQ Drafting · Analysis
// ============================================================

const API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL   = 'claude-sonnet-4-20250514';

// ── Core fetch wrapper ────────────────────────────────────────
async function callAPI(system, userPrompt, maxTokens = 1600, useWebSearch = false) {
  const body = {
    model: MODEL,
    max_tokens: maxTokens,
    system,
    messages: [{ role: 'user', content: userPrompt }],
  };

  if (useWebSearch) {
    body.tools = [{ type: 'web_search_20250305', name: 'web_search' }];
  }

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text().catch(() => res.statusText);
    throw new Error(`Claude API error ${res.status}: ${err}`);
  }

  const data = await res.json();

  // Collect all text blocks (handles tool-use multi-turn transparently)
  return data.content
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('');
}

// ── JSON-safe wrapper ─────────────────────────────────────────
async function callJSON(system, userPrompt, maxTokens = 1600, useWebSearch = false) {
  const raw = await callAPI(
    system + '\n\nIMPORTANT: Respond ONLY with valid JSON. No markdown fences, no explanation text, no preamble.',
    userPrompt,
    maxTokens,
    useWebSearch
  );
  const cleaned = raw.replace(/```json|```/gi, '').trim();
  return JSON.parse(cleaned);
}

// ============================================================
// AGENT 1 — DISCOVERY AGENT
// Input:  procurement request fields
// Output: scored, filtered vendor list
// ============================================================
export async function runDiscoveryAgent(proc) {
  const system = `You are a procurement vendor discovery AI for Indian businesses.
Your job: find 6–8 relevant suppliers for the given procurement request.
Rules:
- Only include vendors with rating >= 3.0 AND a clearly positive review.
- Include 1–2 vendors that FAIL the filter (rating < 3.0 or negative review) so the buyer sees what was excluded. Set approved=false for these.
- Vendor names should be realistic Indian companies or actual companies.
- Reviews should be genuine-sounding customer feedback (15–25 words).
- Scores are composite (price range fit, rating, reliability, category match): 0–100.`;

  const prompt = `Find vendors for this procurement:

Item: ${proc.item}
Category: ${proc.category}
Quantity: ${proc.qty} units
Budget ceiling: ₹${Number(proc.budget).toLocaleString('en-IN')}
Delivery region: ${proc.region}
${proc.specs ? `Specifications: ${proc.specs}` : ''}

Return a JSON array. Each element must have EXACTLY these fields:
{
  "id": "v1",
  "name": "Vendor Company Name",
  "emoji": "🏭",
  "location": "City, State",
  "category": "category string",
  "rating": 4.2,
  "review": "Customer review text here, 15-25 words.",
  "score": 82,
  "approved": true,
  "reason": "Why included or excluded in one short sentence"
}`;

  return callJSON(system, prompt, 2000, true);
}

// ============================================================
// AGENT 2 — RFQ DRAFTING AGENT
// Input:  single vendor + procurement context
// Output: { subject, body }
// ============================================================
export async function runRFQDraftingAgent(proc, vendor) {
  const system = `You are a professional procurement email writer for Indian businesses.
Write concise, professional, personalised Request for Quotation (RFQ) emails.
Tone: formal but approachable. Length: 150–200 words for the body.
Sign off as "Procurement Team" on behalf of the buyer's company.
Include: items needed, quantity, specifications, deadline, and instructions to respond.`;

  const prompt = `Write an RFQ email to this vendor:

Vendor name: ${vendor.name}
Vendor location: ${vendor.location}
Vendor category: ${vendor.category}

Procurement details:
- Item: ${proc.item}
- Quantity: ${proc.qty} units
- Budget ceiling: ₹${Number(proc.budget).toLocaleString('en-IN')}
- Delivery region: ${proc.region}
- Quote deadline: ${proc.deadline}
${proc.specs ? `- Specifications: ${proc.specs}` : ''}

Return JSON with exactly:
{
  "subject": "email subject line",
  "body": "full email body using \\n for line breaks"
}`;

  return callJSON(system, prompt, 800);
}

// ============================================================
// AGENT 3 — ANALYSIS & RECOMMENDATION AGENT
// Input:  all normalised quotes + procurement context
// Output: report object
// ============================================================
export async function runAnalysisAgent(proc, enrichedQuotes) {
  const system = `You are a senior procurement analyst AI.
Analyse vendor quotes and produce a structured recommendation.
Consider: price vs budget, delivery speed, payment terms, vendor reputation (rating), and risk.
Do NOT just pick the cheapest. Pick the best overall value.
Be analytical, specific, and decisive. The buyer will share this report with their CFO.`;

  const prompt = `Analyse these quotes for: ${proc.item} (${proc.qty} units, budget ₹${Number(proc.budget).toLocaleString('en-IN')}, region: ${proc.region})

Quotes received:
${JSON.stringify(enrichedQuotes, null, 2)}

Return JSON with EXACTLY these fields:
{
  "winner": "Exact vendor name",
  "reasoning": "One crisp sentence explaining why this vendor wins (max 20 words)",
  "summary": "3–4 sentence analytical paragraph: compare prices, delivery speed, payment terms, overall recommendation",
  "risks": ["risk flag 1", "risk flag 2", "risk flag 3"],
  "scores": { "Vendor Name": 85, "Other Vendor": 72 },
  "savings": "e.g. ₹12,000 below budget ceiling"
}`;

  return callJSON(system, prompt, 1400);
}
