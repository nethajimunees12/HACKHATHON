import { useMemo, useState } from 'react';
import { FileBarChart2, Download, Printer, FileText, ListChecks, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useStore } from '@/lib/store';
import { Card, Button, SectionHeading, Badge, EmptyState, Field, inputClass, DemoBadge, Spinner } from '@/components/ui';
import { formatDate } from '@/lib/types';

type Kind = 'document' | 'compliance' | 'risk';

interface GeneratedReport {
  kind: Kind;
  title: string;
  executiveSummary: string;
  findings: string[];
  recommendations: string[];
  date: string;
}

export default function Reports() {
  const store = useStore();
  const [kind, setKind] = useState<Kind>('document');
  const [docId, setDocId] = useState<string>('');
  const [title, setTitle] = useState('');
  const [report, setReport] = useState<GeneratedReport | null>(null);

  const latestAnalysis = useMemo(
    () => store.analyses.find((a) => (docId ? a.document_id === docId : true)),
    [store.analyses, docId]
  );

  const generate = () => {
    const date = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    if (kind === 'document') {
      if (!latestAnalysis) return;
      const docName = latestAnalysis.documents?.name ?? 'Document';
      setReport({
        kind,
        title: title.trim() || `Document Analysis Report — ${docName}`,
        executiveSummary: `This report summarises the rule-based analysis of "${docName}". The document received a risk score of ${latestAnalysis.risk_score}/100 (${latestAnalysis.risk_level} risk). ${latestAnalysis.summary}`,
        findings: [
          `${latestAnalysis.clauses.length} clause type(s) identified: ${latestAnalysis.clauses.map((c) => c.title).join(', ') || 'none detected'}.`,
          `${latestAnalysis.risks.length} potential risk finding(s): ${latestAnalysis.risks.filter((r) => r.level === 'high').length} high, ${latestAnalysis.risks.filter((r) => r.level === 'medium').length} medium, ${latestAnalysis.risks.filter((r) => r.level === 'low').length} low.`,
          `${latestAnalysis.obligations.length} obligation type(s) detected.`,
          `${latestAnalysis.missing_info.length} potentially missing element(s): ${latestAnalysis.missing_info.map((m) => m.title).join('; ') || 'none'}.`,
        ],
        recommendations: [
          ...latestAnalysis.risks.filter((r) => r.level === 'high').slice(0, 3).map((r) => `[HIGH] ${r.title}: ${r.action}`),
          ...latestAnalysis.risks.filter((r) => r.level === 'medium').slice(0, 3).map((r) => `[MEDIUM] ${r.title}: ${r.action}`),
          ...latestAnalysis.missing_info.slice(0, 3).map((m) => `[GAP] ${m.title}: ${m.detail}`),
          'Have a qualified legal professional review the document before acting on this analysis.',
        ].slice(0, 7),
        date,
      });
    } else if (kind === 'compliance') {
      const tasks = store.tasks;
      const done = tasks.filter((t) => t.status === 'completed');
      const pending = tasks.filter((t) => t.status === 'pending');
      const pct = tasks.length ? Math.round((done.length / tasks.length) * 100) : 0;
      setReport({
        kind,
        title: title.trim() || 'Compliance Status Report',
        executiveSummary: `The compliance checklist currently stands at ${pct}% complete (${done.length} of ${tasks.length} tasks). ${pending.length} task(s) remain open, of which ${pending.filter((t) => t.due_date && new Date(t.due_date) < new Date()).length} are past their due date. Sample scenarios in the checklist are illustrative and based on common Indian compliance categories.`,
        findings: [
          `Overall completion: ${pct}% (${done.length}/${tasks.length} tasks).`,
          `Open tasks: ${pending.map((t) => `${t.title} (due ${t.due_date ? formatDate(t.due_date) : 'no date set'})`).join('; ') || 'none — all tasks complete'}.`,
          `Category coverage: ${[...new Set(tasks.map((t) => t.category))].join(', ') || 'none'}.`,
        ],
        recommendations: [
          ...pending.filter((t) => t.due_date && new Date(t.due_date) < new Date()).slice(0, 3).map((t) => `[OVERDUE] Prioritise "${t.title}" — was due ${formatDate(t.due_date)}.`),
          ...(pending.some((t) => !t.due_date) ? ['[GAP] Assign due dates to all open tasks so deadlines can be tracked.'] : []),
          '[PROCESS] Review the checklist weekly and assign a named owner to each task.',
          '[VERIFY] Confirm statutory requirements with a qualified professional; sample scenarios are illustrative only.',
        ],
        date,
      });
    } else {
      const risks = store.analyses.flatMap((a) => a.risks);
      const high = risks.filter((r) => r.level === 'high');
      const avg = store.analyses.length ? Math.round(store.analyses.reduce((s, a) => s + a.risk_score, 0) / store.analyses.length) : 0;
      setReport({
        kind,
        title: title.trim() || 'Risk Assessment Report',
        executiveSummary: `Across ${store.analyses.length} analysed document(s), the average risk score is ${avg}/100. ${high.length} high-risk finding(s) were detected. The highest-priority items are listed in the recommendations below.`,
        findings: [
          `Total risk findings: ${risks.length} (${high.length} high, ${risks.filter((r) => r.level === 'medium').length} medium, ${risks.filter((r) => r.level === 'low').length} low).`,
          ...high.slice(0, 4).map((r) => `[HIGH] ${r.title} — ${r.impact}`),
          ...(high.length === 0 ? ['No high-risk findings were detected in the analysed documents.'] : []),
        ],
        recommendations: [
          ...high.slice(0, 4).map((r) => `${r.title}: ${r.action}`),
          ...(store.analyses.length === 0 ? ['Upload and analyse at least one document to populate this report.'] : []),
          'This assessment is generated by a rule-based demo engine and is not legal advice.',
        ],
        date,
      });
    }
  };

  const printOrSave = () => window.print();

  const downloadTxt = () => {
    if (!report) return;
    const lines = [
      report.title,
      `Report date: ${report.date}`,
      '',
      'EXECUTIVE SUMMARY',
      report.executiveSummary,
      '',
      'FINDINGS',
      ...report.findings.map((f) => `- ${f}`),
      '',
      'RECOMMENDATIONS',
      ...report.recommendations.map((r) => `- ${r}`),
      '',
      'Generated by LegalMind AI (demo). Illustrative only — not legal advice.',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (store.loading) return <Spinner label="Loading report data…" />;

  const kinds: { key: Kind; label: string; icon: typeof FileText; desc: string; disabled: boolean }[] = [
    { key: 'document', label: 'Document analysis report', icon: FileText, desc: 'Summary, clauses, risks and gaps for one document', disabled: store.analyses.length === 0 },
    { key: 'compliance', label: 'Compliance report', icon: ListChecks, desc: 'Checklist status, open items and deadlines', disabled: false },
    { key: 'risk', label: 'Risk report', icon: ShieldAlert, desc: 'Risk overview across all analysed documents', disabled: false },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-8 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Report Generator</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            Create professional reports from your actual in-app data. Print or save as PDF from your browser.
          </p>
        </div>
        <DemoBadge label="Uses in-app demo data" />
      </div>

      <Card className="p-6 no-print">
        <SectionHeading title="Choose report type" />
        <div className="grid gap-3 sm:grid-cols-3">
          {kinds.map((k) => (
            <button
              key={k.key}
              onClick={() => !k.disabled && setKind(k.key)}
              disabled={k.disabled}
              className={`focus-ring rounded-xl border p-4 text-left transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
                kind === k.key ? 'border-brand-500/50 bg-brand-500/10' : 'border-white/10 bg-white/[0.03] hover:border-white/20'
              }`}
            >
              <k.icon size={20} className={kind === k.key ? 'text-brand-300' : 'text-slate-400'} aria-hidden />
              <p className="mt-2.5 text-sm font-bold text-white">{k.label}</p>
              <p className="mt-1 text-xs text-slate-500">{k.desc}</p>
              {k.disabled && <p className="mt-2 text-[11px] text-amberx-400">Requires at least one document analysis</p>}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Field label="Report title" hint="Optional — a default will be used">
            <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Custom report title" />
          </Field>
          {kind === 'document' && (
            <Field label="Document">
              <select className={inputClass} value={docId} onChange={(e) => setDocId(e.target.value)} disabled={store.analyses.length === 0}>
                <option value="">Most recent analysis</option>
                {store.documents.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </Field>
          )}
        </div>

        <div className="mt-6">
          <Button onClick={generate} disabled={kind === 'document' && !latestAnalysis}>
            <FileBarChart2 size={16} /> Generate {kind} report
          </Button>
        </div>
      </Card>

      {report && (
        <Card strong className="print-light p-8 sm:p-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-400">LegalMind AI</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-white">{report.title}</h2>
              <p className="mt-1 text-xs text-slate-400">Report date: {report.date}</p>
            </div>
            <div className="flex gap-2 no-print">
              <Button variant="secondary" onClick={downloadTxt}><Download size={15} /> Download</Button>
              <Button onClick={printOrSave}><Printer size={15} /> Print / Save PDF</Button>
            </div>
          </div>

          <div className="mt-8 space-y-8">
            <section>
              <h3 className="text-sm font-bold uppercase tracking-wider text-brand-300">Executive summary</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">{report.executiveSummary}</p>
            </section>
            <section>
              <h3 className="text-sm font-bold uppercase tracking-wider text-brand-300">Findings</h3>
              <ul className="mt-3 space-y-2.5">
                {report.findings.map((f, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300">
                    <FileText size={14} className="mt-1 shrink-0 text-slate-500" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="text-sm font-bold uppercase tracking-wider text-brand-300">Recommendations</h3>
              <ul className="mt-3 space-y-2.5">
                {report.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300">
                    <CheckCircle2 size={14} className="mt-1 shrink-0 text-emeraldx-400" aria-hidden />
                    {r}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="mt-10 rounded-xl border border-amberx-500/25 bg-amberx-500/[0.06] p-4">
            <p className="text-xs leading-relaxed text-amberx-400/90">
              This report was generated by LegalMind AI from demo application data. It is illustrative, does not verify legal compliance, and is not legal advice.
            </p>
          </div>
        </Card>
      )}

      {!report && (
        <EmptyState
          icon={<FileBarChart2 size={22} />}
          title="No report generated yet"
          description="Pick a report type above and generate a report from your actual workspace data. For document reports, analyse a document first."
          action={<Badge tone="warning">Demo data will be labelled in the report</Badge>}
        />
      )}
    </div>
  );
}
