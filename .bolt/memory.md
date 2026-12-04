# Project memory

## Product intent & audience

- LEGALMIND AI: premium multi-page legal-tech SaaS (Vite + React + TS + Tailwind). Features: AI legal assistant, document intelligence, compliance engine, risk detection, report generator, plus unique tools (Legal Risk Radar, Clause Explainer, Compliance Timeline, Document Comparison, Knowledge Center).
- Focus on Indian law topics (Constitution, consumer rights, contracts, employment, IP, data privacy); compliance scenarios are sample/illustrative only.
- Audience: legal self-serve users / hackathon judges; must feel like a polished international SaaS product, not a landing-page mockup. Hackathon-ready, function-first.
- Hard requirements: no dead ends, no invented legal citations, honest labeling of demo mode, AI API keys stay server-side, "no legal advice" framing.

## Brand personality & voice

- Premium, trustworthy, futuristic legal-tech; confident but honest about limits (demo-mode labels, disclaimers).
- Professional, clear, simple-English explanations for complex legal content.

## Visual design & UX direction

- Palette: deep midnight navy base, electric blue + violet accents, white/soft-grey type; glassmorphism used selectively; premium gradients; subtle animations and smooth transitions.
- Lucide React icons throughout (logos included); elegant charts for stats/risk/compliance.
- Consistent spacing, responsive layouts, accessibility and keyboard support.
- Every screen needs loading, error, and empty states; input validation on forms.
- Prefer distinctive, non-templated layouts; avoid generic boilerplate designs.

## Decisions, constraints & rationale

- Stack: React + TypeScript, Tailwind, Lucide icons; `@/` path alias for module imports; no extra UI/icon packages unless required.
- `src/App.tsx` was the blank-screen root cause: entry was starter placeholder while pages existed unwired; now routes all 11 pages (Landing, Dashboard, Assistant, Documents, Compliance, Risk, Risk Radar, Comparison, Knowledge Center, Reports, Settings) + 404.
- Supabase client previously crashed on missing `.env` (undefined credentials throw at startup). Fix: data layer abstraction — use Supabase when configured, transparently fall back to localStorage demo storage otherwise. Schema and sample compliance tasks already applied when Supabase was available.
- Settings page uses shared wipe method on the data layer; stray helper removed from preferences file.
- Demo AI fallback: assistant uses a service abstraction with honest demo responses when no API configured; document uploads support PDF/TXT with validation, extraction where supported.
- Reports render from actual available results (analysis/compliance/risk) with executive summary, findings, recommendations; support PDF download and printing; demo data labeled.
- Verification loop in use: typecheck + production build must pass; verify root URL renders landing page.

## Open questions & assumptions

- No `.env` in the current environment — is Supabase expected to be configured later, or is localStorage the long-term demo storage?
- No real AI API configured — confirm whether a server-side AI proxy will be added post-hackathon.
- Whether "documented risk levels" explanations (Low/Medium/High) content is final or needs legal review.
- Exact report PDF generation approach (print-based vs library) not yet pinned down.