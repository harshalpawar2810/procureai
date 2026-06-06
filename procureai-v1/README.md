# ProcureAI V1 — Agentic Procurement OS

End-to-end AI-powered procurement platform. V1 MVP build.

## What this does

Complete procurement cycle in one app:

1. **Create** a procurement request (item, qty, budget, region, deadline)
2. **Discover** vendors automatically (AI web search + rating/sentiment filter)
3. **Draft** personalised RFQ emails per vendor (AI-written)
4. **Collect** vendor quotes (manual entry in V1)
5. **Analyse** all quotes and generate a ranked AI report with winner recommendation

## Tech stack

- React 18 + Vite
- Claude Sonnet (claude-sonnet-4-20250514) via Anthropic API
- Web search tool (web_search_20250305) for vendor discovery
- localStorage persistence (no backend in V1)
- Pure CSS design system (no UI library)

## Fonts used

- Instrument Serif (display / headings)
- DM Sans (body text)
- JetBrains Mono (prices / codes)

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Add your Anthropic API key

The app calls the Anthropic API directly from the browser.
Open `src/utils/claude.js` and you'll see the fetch call to:

```
https://api.anthropic.com/v1/messages
```

For local development, the API key is handled by the claude.ai artifact environment.
For standalone deployment, add a proxy (see V2 for proper backend with key management).

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Project structure

```
procureai-v1/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx              # Entry point
    ├── App.jsx               # Root + simple router
    ├── styles/
    │   └── globals.css       # Full design system
    ├── hooks/
    │   ├── useStore.jsx      # Global state (React Context)
    │   └── useToast.jsx      # Toast notifications
    ├── utils/
    │   ├── storage.js        # localStorage helpers
    │   └── claude.js         # All 3 AI agents
    ├── components/
    │   ├── Sidebar.jsx
    │   ├── ProgressBar.jsx
    │   └── steps/
    │       ├── StepVendors.jsx   # Step 1: vendor review
    │       ├── StepEmails.jsx    # Step 2: RFQ email drafts
    │       ├── StepQuotes.jsx    # Step 3: quote entry
    │       └── StepReport.jsx    # Step 4: AI report
    └── pages/
        ├── Dashboard.jsx
        ├── NewProcurement.jsx
        ├── ProcurementDetail.jsx  # Orchestrates all steps
        ├── Procurements.jsx
        └── Reports.jsx
```

---

## The 3 AI agents

### Agent 1 — Discovery Agent (`runDiscoveryAgent`)
- Triggered: on new procurement creation
- Uses: web_search tool + Claude analysis
- Output: 6–8 scored vendors with ratings, reviews, approval status
- Filter: rating ≥ 3.0 + positive sentiment NLP

### Agent 2 — RFQ Drafting Agent (`runRFQDraftingAgent`)
- Triggered: after buyer approves vendor list
- Uses: Claude text generation (no search needed)
- Output: personalised { subject, body } email per vendor

### Agent 3 — Analysis Agent (`runAnalysisAgent`)
- Triggered: after buyer clicks "Generate AI Report"
- Uses: Claude analysis of all normalised quotes
- Output: winner, reasoning, summary, risk flags, scores, savings

---

## V2 Roadmap

The next version adds:

- **Vendor magic-link portal** — vendors submit structured quotes via a signed URL (no email parsing needed)
- **Supabase backend** — PostgreSQL + Auth + Row Level Security (multi-tenant)
- **Gmail MCP send** — one-click send from buyer's own Gmail
- **Auto follow-up agent** — one reminder at 50% of deadline
- **Team collaboration** — approver role, shareable report link
- **Stripe billing** — per-request pricing

---

## Deploy to Vercel

```bash
npm run build
# Drop the dist/ folder to Vercel, Netlify, or any static host
```

Note: For production, move the API calls to a backend proxy (Next.js API routes recommended in V2) to avoid exposing the Anthropic API key in the browser.

---

## License

MIT
