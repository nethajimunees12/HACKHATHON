import { Link } from 'react-router-dom';
import { useState } from 'react';
import {
  ArrowRight, Sparkles, FileText, ListChecks, ShieldCheck, MessageSquareText,
  Lock, Eye, EyeOff, Trash2, Server, ChevronDown, Check, Menu, X, Radar,
  GitCompare, BookOpen, FileBarChart2, Loader2,
} from 'lucide-react';
import { MarketingHeader, MarketingFooter, BrandMark } from '@/components/layouts';
import { scrollToSection } from '@/lib/scroll';
import { Badge, Button, Card } from '@/components/ui';

const FEATURES = [
  {
    icon: MessageSquareText,
    title: 'AI Legal Assistant',
    description: 'Ask questions about the Indian Constitution, consumer rights, contracts, employment law, IP and data privacy — in plain English.',
  },
  {
    icon: FileText,
    title: 'Document Intelligence',
    description: 'Upload PDFs or text documents and get summaries, clause identification, obligations and potential risks in seconds.',
  },
  {
    icon: ListChecks,
    title: 'Smart Compliance Engine',
    description: 'Track Indian compliance requirements with checklists, deadlines, progress scores and custom tasks.',
  },
  {
    icon: AlertTriangleIcon,
    title: 'Risk Detection Engine',
    description: 'Low, medium and high risk findings with plain-language explanations, potential impact and recommended actions.',
  },
  {
    icon: Radar,
    title: 'Legal Risk Radar',
    description: 'A visual command centre for your risk landscape — spot concentration of high-risk findings at a glance.',
  },
  {
    icon: GitCompare,
    title: 'Document Comparison',
    description: 'Compare two text documents side by side with highlighted differences, sentence by sentence.',
  },
  {
    icon: FileBarChart2,
    title: 'Report Generator',
    description: 'Generate executive-ready document, compliance and risk reports. Print or save as PDF.',
  },
  {
    icon: BookOpen,
    title: 'Legal Knowledge Center',
    description: 'A searchable library of plain-English explainers on Indian law topics, from DPDP to tenancy.',
  },
];

function AlertTriangleIcon(props: { size?: number; className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={props.size ?? 24} height={props.size ?? 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className} aria-hidden>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 20h16a2 2 0 0 0 1.73-2Z" />
      <path d="M12 9v4" /><path d="M12 17h.01" />
    </svg>
  );
}

const STEPS = [
  { n: '01', title: 'Ask or upload', text: 'Start a conversation with the assistant, or upload a PDF or text document for analysis.' },
  { n: '02', title: 'AI analysis', text: 'The engine extracts summaries, clauses, obligations and risk signals — all explained in simple language.' },
  { n: '03', title: 'Track & act', text: 'Log compliance tasks, monitor your risk radar, and generate professional reports when you\u2019re ready.' },
];

const FAQS = [
  {
    q: 'Is LegalMind AI a law firm?',
    a: 'No. LegalMind AI is an educational demonstration platform. It provides general legal information and illustrative analysis — it is not legal advice and does not create an advocate-client relationship.',
  },
  {
    q: 'Are the AI answers real legal advice?',
    a: 'No. The assistant runs in demo mode with a curated knowledge base covering common Indian law topics. Responses are general information for learning. Always verify with a qualified advocate.',
  },
  {
    q: 'How does document analysis work?',
    a: 'Text is extracted locally in your browser (PDF and TXT supported). A rule-based analysis engine identifies clause types, obligations and risk patterns. Clearly labelled as illustrative — it does not verify legal compliance.',
  },
  {
    q: 'What happens to my uploaded documents?',
    a: 'In this demo, documents are stored in the platform database for the demo workspace. You can delete them at any time from Document Intelligence or Settings. Do not upload documents containing real confidential client data.',
  },
  {
    q: 'Which jurisdictions are covered?',
    a: 'Content focuses on Indian law — the Constitution, Consumer Protection Act, Indian Contract Act, labour codes, IP statutes and the DPDP Act, 2023.',
  },
  {
    q: 'Can I generate official compliance reports?',
    a: 'The report generator produces documents from your actual in-app data plus labelled sample data. Reports are for internal discussion and education — not official filings.',
  },
];

function FaqItem({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  return (
    <div className="glass rounded-xl overflow-hidden">
      <button className="focus-ring flex w-full items-center justify-between gap-4 px-5 py-4 text-left" onClick={onToggle} aria-expanded={open}>
        <span className="text-sm font-semibold text-white">{q}</span>
        <ChevronDown size={18} className={`shrink-0 text-brand-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      <div className={`grid transition-all duration-300 ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
        <div className="overflow-hidden">
          <p className="px-5 pb-5 text-sm leading-relaxed text-slate-400">{a}</p>
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-navy-950">
      <MarketingHeader />

      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-brand-500/25 blur-[120px]" />
          <div className="absolute top-20 right-10 h-80 w-80 rounded-full bg-violetx-600/20 blur-[120px]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:56px_56px]" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center animate-fade-up">
            <Badge tone="brand" className="mb-6 px-3 py-1">
              <Sparkles size={13} aria-hidden /> Intelligent legal technology platform
            </Badge>
            <h1 className="font-display text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-6xl">
              Legal clarity, <span className="text-gradient">powered by intelligence</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
              LegalMind AI helps you understand legal documents, track compliance and learn your rights under Indian law — with an AI assistant, risk detection and professional reporting in one workspace.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/dashboard" className="focus-ring inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-violetx-600 px-7 py-3.5 text-sm font-semibold text-white shadow-glow transition-all hover:brightness-110 sm:w-auto">
                Get Started <ArrowRight size={16} aria-hidden />
              </Link>
              <button
                onClick={() => scrollToSection('#features')}
                className="focus-ring inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-7 py-3.5 text-sm font-semibold text-slate-100 transition-all hover:bg-white/[0.1] sm:w-auto"
              >
                Explore Features
              </button>
            </div>
            <p className="mt-5 text-xs text-slate-500">Free demo · No sign-up required · Not legal advice</p>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto mt-16 max-w-4xl animate-fade-up" style={{ animationDelay: '0.15s' }}>
            <Card strong className="overflow-hidden p-0">
              <div className="flex items-center gap-2 border-b border-white/[0.06] bg-white/[0.03] px-5 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-rosex-500/70" aria-hidden />
                <span className="h-2.5 w-2.5 rounded-full bg-amberx-500/70" aria-hidden />
                <span className="h-2.5 w-2.5 rounded-full bg-emeraldx-500/70" aria-hidden />
                <span className="ml-3 text-xs text-slate-500">LegalMind AI — Document Analysis</span>
              </div>
              <div className="grid gap-6 p-6 sm:grid-cols-3 sm:p-8">
                <div className="glass rounded-xl p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Risk Score</p>
                  <p className="mt-2 text-4xl font-bold text-amberx-400">42<span className="text-lg text-slate-500">/100</span></p>
                  <p className="mt-1 text-xs text-slate-400">Medium risk detected</p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <div className="h-full w-[42%] rounded-full bg-gradient-to-r from-amberx-500 to-rosex-500" aria-hidden />
                  </div>
                </div>
                <div className="glass rounded-xl p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Clauses Found</p>
                  <p className="mt-2 text-4xl font-bold text-white">8</p>
                  <p className="mt-1 text-xs text-slate-400">Termination, payment, IP…</p>
                  <div className="mt-3 flex gap-1.5" aria-hidden>
                    {[...Array(8)].map((_, i) => (
                      <span key={i} className="h-1.5 flex-1 rounded-full bg-brand-500/60" />
                    ))}
                  </div>
                </div>
                <div className="glass rounded-xl p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Compliance</p>
                  <p className="mt-2 text-4xl font-bold text-emeraldx-400">78%</p>
                  <p className="mt-1 text-xs text-slate-400">7 of 9 tasks complete</p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-emeraldx-500 to-brand-400" aria-hidden />
                  </div>
                </div>
              </div>
            </Card>
            <div className="absolute -bottom-5 left-1/2 h-px w-2/3 bg-gradient-to-r from-transparent via-brand-500/50 to-transparent" aria-hidden />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <Badge tone="violet" className="mb-4">Platform</Badge>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">Everything a legal workflow needs</h2>
            <p className="mt-4 text-slate-400">Eight integrated modules, from conversational legal awareness to document comparison and report generation.</p>
          </div>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <Card key={f.title} className="group p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/30">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/20 to-violetx-600/20 text-brand-300 transition-colors group-hover:text-brand-200" aria-hidden>
                  <f.icon size={22} />
                </div>
                <h3 className="mt-4 text-base font-bold text-white">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20 border-y border-white/[0.06] bg-white/[0.015] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <Badge tone="brand" className="mb-4">Process</Badge>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">How it works</h2>
          </div>
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="relative text-center md:text-left">
                <span className="font-mono text-5xl font-bold text-brand-500/25" aria-hidden>{s.n}</span>
                <h3 className="mt-3 text-lg font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link to="/dashboard" className="focus-ring inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-violetx-600 px-6 py-3 text-sm font-semibold text-white shadow-glow transition-all hover:brightness-110">
              Try the platform <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="scroll-mt-20 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <Badge tone="warning" className="mb-4">Illustrative</Badge>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">Demonstration statistics</h2>
            <p className="mt-4 text-sm text-slate-500">Sample figures shown to illustrate the platform's capabilities — not real-world performance data.</p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-5 lg:grid-cols-4">
            {[
              { v: '10,000+', l: 'Demo documents analysed' },
              { v: '6', l: 'Indian law topics covered' },
              { v: '12+', l: 'Clause types identified' },
              { v: '3', l: 'Risk levels explained' },
            ].map((s) => (
              <Card key={s.l} className="p-6 text-center">
                <p className="text-gradient text-3xl font-bold sm:text-4xl">{s.v}</p>
                <p className="mt-2 text-xs text-slate-400 sm:text-sm">{s.l}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Security */}
      <section id="security" className="scroll-mt-20 border-y border-white/[0.06] bg-white/[0.015] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <Badge tone="success" className="mb-4"><ShieldCheck size={13} aria-hidden /> Privacy first</Badge>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">Security &amp; privacy by design</h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-400">
                Legal documents are among the most sensitive files you handle. The platform is engineered around data minimisation and transparency.
              </p>
              <ul className="mt-8 space-y-4">
                {[
                  { icon: Lock, t: 'No API keys in the browser', d: 'Any external AI integration is designed to run through a secure server endpoint — keys never ship to frontend code.' },
                  { icon: EyeOff, d: 'Analysis happens on extracted text only; nothing is shared with third parties by the platform.', t: 'No third-party sharing' },
                  { icon: Trash2, t: 'Delete anytime', d: 'Documents, analyses and chat history can be permanently deleted from Settings at any time.' },
                  { icon: Eye, t: 'Honest labelling', d: 'Every AI answer, sample checklist and demo statistic is clearly labelled so you always know what you are looking at.' },
                ].map((item) => (
                  <li key={item.t} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emeraldx-500/10 text-emeraldx-400" aria-hidden>
                      <item.icon size={18} />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-white">{item.t}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">{item.d}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <Card strong className="p-8">
              <div className="flex items-center gap-3">
                <Server className="text-brand-300" size={22} aria-hidden />
                <h3 className="text-lg font-bold text-white">Responsible AI architecture</h3>
              </div>
              <div className="mt-6 space-y-4">
                {['AI service abstraction with honest demo fallback', 'Server-side API handling when a live AI is configured', 'Sample data and demo modes clearly labelled', 'No legal advice, no invented citations', 'Educational disclaimers on every module'].map((line) => (
                  <div key={line} className="flex items-start gap-3 text-sm text-slate-300">
                    <Check size={16} className="mt-0.5 shrink-0 text-emeraldx-400" aria-hidden />
                    {line}
                  </div>
                ))}
              </div>
              <div className="mt-8 rounded-xl border border-amberx-500/25 bg-amberx-500/[0.06] p-4">
                <p className="text-xs leading-relaxed text-amberx-400/90">
                  LegalMind AI is a demonstration platform. It does not verify legal compliance and its outputs are not legal advice.
                </p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center">
            <Badge tone="brand" className="mb-4">FAQ</Badge>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">Frequently asked questions</h2>
          </div>
          <div className="mt-12 space-y-3">
            {FAQS.map((f, i) => (
              <FaqItem key={f.q} q={f.q} a={f.a} open={openFaq === i} onToggle={() => setOpenFaq(openFaq === i ? null : i)} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <Card strong className="relative overflow-hidden p-10 text-center sm:p-14">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-brand-500/30 blur-[100px]" aria-hidden />
            <div className="relative">
              <BrandMark size="lg" />
              <h2 className="mt-6 font-display text-3xl font-semibold text-white sm:text-4xl">Ready to explore LegalMind AI?</h2>
              <p className="mx-auto mt-4 max-w-xl text-sm text-slate-400 sm:text-base">
                Jump into the dashboard — no account needed. Ask a question, analyse a document, and see the full platform in action.
              </p>
              <Link to="/dashboard" className="focus-ring mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-violetx-600 px-8 py-3.5 text-sm font-semibold text-white shadow-glow transition-all hover:brightness-110">
                Open the Dashboard <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
          </Card>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
