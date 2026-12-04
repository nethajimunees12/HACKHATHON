import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Radar, ShieldAlert, AlertTriangle, ShieldCheck, ArrowRight } from 'lucide-react';
import { useStore } from '@/lib/store';
import { Card, SectionHeading, Badge, EmptyState, Spinner, Button, DemoBadge } from '@/components/ui';
import { RiskRadar, DonutChart } from '@/components/charts';
import { timeAgo } from '@/lib/types';

export default function RiskRadarPage() {
  const store = useStore();
  const [focusDoc, setFocusDoc] = useState<string | null>(null);

  const allRisks = useMemo(
    () => store.analyses.flatMap((a) => a.risks.map((r) => ({ ...r, docName: a.documents?.name ?? 'Document', docId: a.document_id }))),
    [store.analyses]
  );

  if (store.loading) return <Spinner label="Loading risk radar…" />;

  const visible = focusDoc ? allRisks.filter((r) => r.docId === focusDoc) : allRisks;
  const docAnalyses = focusDoc ? store.analyses.filter((a) => a.document_id === focusDoc) : store.analyses;
  const avg = docAnalyses.length ? Math.round(docAnalyses.reduce((s, a) => s + a.risk_score, 0) / docAnalyses.length) : 0;
  const high = visible.filter((r) => r.level === 'high');
  const topRisks = [...visible].filter((r) => r.level !== 'low').slice(0, 5);

  const verdict =
    avg >= 65
      ? { text: 'Elevated risk', tone: 'danger' as const, advice: 'Several high-risk signals detected across your documents. Prioritise reviewing high findings before signing anything new.' }
      : avg >= 35
        ? { text: 'Moderate risk', tone: 'warning' as const, advice: 'A mix of manageable risk factors. Focus on medium findings that need negotiation.' }
        : { text: 'Healthy risk profile', tone: 'success' as const, advice: 'No significant risk signals detected in the analysed documents. Keep monitoring as you add more.' };

  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Legal Risk Radar</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            A visual command centre for your risk landscape across every analysed document.
          </p>
        </div>
        <DemoBadge label="Derived from demo analysis" />
      </div>

      {store.analyses.length === 0 ? (
        <EmptyState
          icon={<Radar size={22} />}
          title="The radar is quiet"
          description="Upload and analyse a document to populate your risk radar with live findings."
          action={<Link to="/documents"><Button>Go to Document Intelligence <ArrowRight size={15} /></Button></Link>}
        />
      ) : (
        <>
          <Card strong className="relative overflow-hidden p-6 sm:p-8">
            <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full blur-[90px]" style={{ background: avg >= 65 ? 'rgba(244,63,94,0.25)' : avg >= 35 ? 'rgba(245,158,11,0.22)' : 'rgba(16,185,129,0.22)' }} aria-hidden />
            <div className="relative flex flex-col items-center gap-8 lg:flex-row lg:gap-12">
              <DonutChart value={avg} label={`Aggregate risk score — ${verdict.text}`} tone={verdict.tone === 'danger' ? 'danger' : verdict.tone === 'warning' ? 'warning' : 'success'} size={160} />
              <div className="w-full flex-1">
                <Badge tone={verdict.tone} className="mb-3">{verdict.text}</Badge>
                <p className="text-sm leading-relaxed text-slate-300">{verdict.advice}</p>
                <div className="mt-5">
                  <RiskRadar risks={visible} />
                </div>
              </div>
            </div>
          </Card>

          {/* Document selector */}
          <div>
            <SectionHeading title="By document" subtitle="Select a document to focus the radar on its findings." />
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFocusDoc(null)}
                className={`focus-ring rounded-xl border px-4 py-2 text-xs font-semibold transition-all ${focusDoc === null ? 'border-brand-500/50 bg-brand-500/15 text-white' : 'border-white/10 bg-white/[0.04] text-slate-400 hover:text-white'}`}
              >
                All documents ({allRisks.length})
              </button>
              {store.documents.map((d) => {
                const count = allRisks.filter((r) => r.docId === d.id).length;
                const analysis = store.analyses.find((a) => a.document_id === d.id);
                const tone = analysis?.risk_level === 'high' ? '#F43F5E' : analysis?.risk_level === 'medium' ? '#F59E0B' : '#10B981';
                return (
                  <button
                    key={d.id}
                    onClick={() => setFocusDoc(d.id)}
                    className={`focus-ring flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-all ${focusDoc === d.id ? 'border-brand-500/50 bg-brand-500/15 text-white' : 'border-white/10 bg-white/[0.04] text-slate-400 hover:text-white'}`}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ background: tone }} aria-hidden />
                    {d.name} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Priority risks */}
          <div>
            <SectionHeading title="Priority findings" subtitle="The highest-priority risks across the current selection." />
            {topRisks.length === 0 ? (
              <EmptyState icon={<ShieldCheck size={22} />} title="No high or medium findings" description="Nothing needs urgent attention in the current selection." />
            ) : (
              <div className="space-y-3">
                {topRisks.map((r, i) => {
                  const Icon = r.level === 'high' ? ShieldAlert : AlertTriangle;
                  const color = r.level === 'high' ? 'text-rosex-400' : 'text-amberx-400';
                  return (
                    <Card key={i} className="flex items-start gap-4 p-5 transition-transform hover:-translate-y-0.5">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${r.level === 'high' ? 'bg-rosex-500/15' : 'bg-amberx-500/15'} ${color}`} aria-hidden>
                        <Icon size={19} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-white">{r.title}</h3>
                          <Badge tone={r.level === 'high' ? 'danger' : 'warning'}>{r.level.toUpperCase()}</Badge>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{r.impact}</p>
                        <p className="mt-1 text-[11px] text-slate-500">Source: {r.docName} · {r.action}</p>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          {/* Signal summary */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="p-5 text-center">
              <ShieldAlert size={22} className="mx-auto text-rosex-400" aria-hidden />
              <p className="mt-2 text-3xl font-bold text-white">{high.length}</p>
              <p className="mt-1 text-xs text-slate-400">High-risk findings requiring attention</p>
            </Card>
            <Card className="p-5 text-center">
              <AlertTriangle size={22} className="mx-auto text-amberx-400" aria-hidden />
              <p className="mt-2 text-3xl font-bold text-white">{visible.filter((r) => r.level === 'medium').length}</p>
              <p className="mt-1 text-xs text-slate-400">Medium-risk findings to negotiate</p>
            </Card>
            <Card className="p-5 text-center">
              <ShieldCheck size={22} className="mx-auto text-emeraldx-400" aria-hidden />
              <p className="mt-2 text-3xl font-bold text-white">{visible.filter((r) => r.level === 'low').length}</p>
              <p className="mt-1 text-xs text-slate-400">Low-risk findings, standard terms</p>
            </Card>
          </div>

          <p className="text-xs text-slate-500">
            Last updated {store.analyses[0] ? timeAgo(store.analyses[0].created_at) : '—'} · Based on {store.analyses.length} analysis{store.analyses.length !== 1 ? 'es' : ''}. Illustrative only — not legal advice.
          </p>
        </>
      )}
    </div>
  );
}
