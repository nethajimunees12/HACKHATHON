import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ShieldAlert, ShieldCheck, Radar as RadarIcon, Eye, ArrowRight } from 'lucide-react';
import { useStore } from '@/lib/store';
import { Card, SectionHeading, Badge, EmptyState, Spinner, Button } from '@/components/ui';
import { RiskRadar, DonutChart } from '@/components/charts';
import type { RiskItem } from '@/lib/types';

const LEVEL_INFO = [
  {
    level: 'high' as const,
    icon: ShieldAlert,
    title: 'High risk',
    tone: 'danger' as const,
    color: '#F43F5E',
    meaning: 'Clauses or gaps that could cause serious financial or legal harm — e.g. unlimited liability, non-refundable payments, or one-sided termination rights. Address these before signing.',
  },
  {
    level: 'medium' as const,
    icon: AlertTriangle,
    title: 'Medium risk',
    tone: 'warning' as const,
    color: '#F59E0B',
    meaning: 'Terms that need negotiation or closer review — e.g. broad indemnities, exclusivity restrictions, or auto-renewal deadlines. Usually manageable with small edits.',
  },
  {
    level: 'low' as const,
    icon: ShieldCheck,
    title: 'Low risk',
    tone: 'success' as const,
    color: '#10B981',
    meaning: 'Generally standard or protective clauses — e.g. defined notice periods or force majeure. Quick check for balance is enough.',
  },
];

export default function Risk() {
  const store = useStore();
  const [selectedLevel, setSelectedLevel] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [selectedDocId, setSelectedDocId] = useState<string>('all');

  const allRisks = useMemo(
    () => store.analyses.flatMap((a) => a.risks.map((r) => ({ ...r, docName: a.documents?.name ?? 'Document', docId: a.document_id, analysisId: a.id }))),
    [store.analyses]
  );

  const filtered = allRisks
    .filter((r) => (selectedLevel === 'all' ? true : r.level === selectedLevel))
    .filter((r) => (selectedDocId === 'all' ? true : r.docId === selectedDocId));

  if (store.loading) return <Spinner label="Loading risk data…" />;

  const avgScore = store.analyses.length ? Math.round(store.analyses.reduce((s, a) => s + a.risk_score, 0) / store.analyses.length) : 0;

  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Risk Detection Engine</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            Every risk finding from your analysed documents, with impact and recommended actions.
          </p>
        </div>
      </div>

      {/* Level explanations */}
      <div className="grid gap-4 sm:grid-cols-3">
        {LEVEL_INFO.map((lvl) => (
          <Card key={lvl.level} className="p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: `${lvl.color}1f`, color: lvl.color }} aria-hidden>
                <lvl.icon size={19} />
              </span>
              <h2 className="text-sm font-bold text-white">{lvl.title}</h2>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">{lvl.meaning}</p>
          </Card>
        ))}
      </div>

      {store.analyses.length === 0 ? (
        <EmptyState
          icon={<RadarIcon size={22} />}
          title="No risk data yet"
          description="Upload and analyse a document first — detected risks will appear here with explanations and recommended actions."
          action={<Link to="/documents"><Button><Eye size={16} /> Go to Document Intelligence</Button></Link>}
        />
      ) : (
        <>
          {/* Overview */}
          <Card className="p-6">
            <SectionHeading title="Risk overview" subtitle={`Based on ${store.analyses.length} document analysis${store.analyses.length > 1 ? 'es' : ''}.`} />
            <div className="flex flex-col items-center gap-8 lg:flex-row">
              <DonutChart
                value={avgScore}
                label="Average risk score"
                tone={avgScore >= 65 ? 'danger' : avgScore >= 35 ? 'warning' : 'success'}
                size={130}
              />
              <div className="w-full flex-1">
                <RiskRadar risks={allRisks} />
              </div>
            </div>
          </Card>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-xl border border-white/10 bg-white/[0.04] p-1" role="tablist" aria-label="Filter risks by level">
              {(['all', 'high', 'medium', 'low'] as const).map((lvl) => (
                <button
                  key={lvl}
                  role="tab"
                  aria-selected={selectedLevel === lvl}
                  onClick={() => setSelectedLevel(lvl)}
                  className={`focus-ring rounded-lg px-3.5 py-2 text-xs font-semibold capitalize transition-all ${selectedLevel === lvl ? 'bg-gradient-to-r from-brand-500 to-violetx-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  {lvl}
                </button>
              ))}
            </div>
            <select
              value={selectedDocId}
              onChange={(e) => setSelectedDocId(e.target.value)}
              className="focus-ring rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-white"
              aria-label="Filter by document"
            >
              <option value="all">All documents</option>
              {store.documents.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <span className="text-xs text-slate-500">{filtered.length} finding{filtered.length !== 1 ? 's' : ''}</span>
          </div>

          {/* Findings */}
          {filtered.length === 0 ? (
            <EmptyState icon={<ShieldCheck size={22} />} title="No findings at this level" description="No risks match the selected filters. Try another level or document." />
          ) : (
            <div className="space-y-3">
              {filtered.map((r, i) => (
                <Card key={`${r.analysisId}-${i}`} className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Badge tone={r.level === 'high' ? 'danger' : r.level === 'medium' ? 'warning' : 'success'}>
                        {r.level.toUpperCase()} RISK
                      </Badge>
                      <h3 className="text-sm font-bold text-white">{r.title}</h3>
                    </div>
                    <span className="text-xs text-slate-500">from {r.docName}</span>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-white/[0.03] p-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Potential impact</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">{r.impact}</p>
                    </div>
                    <div className="rounded-xl bg-brand-500/[0.07] p-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-brand-300">Recommended action</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">{r.action}</p>
                    </div>
                  </div>
                  {r.excerpt && <p className="mt-3 rounded-lg bg-white/[0.02] p-3 text-[11px] italic text-slate-500">"{r.excerpt}"</p>}
                </Card>
              ))}
            </div>
          )}

          {/* Per-document history */}
          <div>
            <SectionHeading title="Analysis history" />
            <div className="grid gap-4 sm:grid-cols-2">
              {store.analyses.map((a) => (
                <Card key={a.id} className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-bold text-white">{a.documents?.name ?? 'Document'}</p>
                    <Badge tone={a.risk_level === 'high' ? 'danger' : a.risk_level === 'medium' ? 'warning' : 'success'}>{a.risk_score}/100</Badge>
                  </div>
                  <div className="mt-3 flex gap-2 text-[11px] text-slate-400">
                    <span>{a.risks.filter((r: RiskItem) => r.level === 'high').length} high</span>
                    <span>·</span>
                    <span>{a.risks.filter((r: RiskItem) => r.level === 'medium').length} medium</span>
                    <span>·</span>
                    <span>{a.risks.filter((r: RiskItem) => r.level === 'low').length} low</span>
                  </div>
                  <Link to="/radar" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-300 hover:text-brand-200">
                    View in Risk Radar <ArrowRight size={12} />
                  </Link>
                </Card>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
