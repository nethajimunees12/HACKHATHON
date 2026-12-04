import { Link } from 'react-router-dom';
import {
  FileText, ListChecks, AlertTriangle, MessageSquareText, ArrowRight, Clock,
  Sparkles, Radar, Upload, ShieldCheck,
} from 'lucide-react';
import { useStore } from '@/lib/store';
import { Card, SectionHeading, StatTile, Spinner, ErrorState, EmptyState, Button, Badge } from '@/components/ui';
import { DonutChart, BarSeries, RiskRadar } from '@/components/charts';
import { timeAgo, formatDate } from '@/lib/types';

export default function Dashboard() {
  const store = useStore();

  if (store.loading) return <Spinner label="Loading your workspace…" />;
  if (store.error) return <ErrorState message={`Could not load workspace data: ${store.error}`} onRetry={store.refresh} />;

  const { documents, analyses, tasks, activities } = store;
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const compliancePct = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  const highRisks = analyses.flatMap((a) => a.risks).filter((r) => r.level === 'high').length;
  const allRisks = analyses.flatMap((a) => a.risks);
  const avgRisk = analyses.length ? Math.round(analyses.reduce((s, a) => s + a.risk_score, 0) / analyses.length) : 0;

  const weekly = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const label = d.toLocaleDateString('en-IN', { weekday: 'short' });
    const value = activities.filter((a) => {
      const ad = new Date(a.created_at);
      return ad.toDateString() === d.toDateString();
    }).length;
    return { label, value };
  });

  const upcoming = tasks
    .filter((t) => t.status === 'pending')
    .sort((a, b) => (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999'))
    .slice(0, 4);

  const quickActions = [
    { to: '/assistant', icon: MessageSquareText, label: 'Ask the AI Assistant', desc: 'Legal questions in plain English' },
    { to: '/documents', icon: Upload, label: 'Upload a document', desc: 'PDF or TXT for instant analysis' },
    { to: '/compliance', icon: ListChecks, label: 'Review compliance', desc: 'Check pending tasks and deadlines' },
    { to: '/reports', icon: FileText, label: 'Generate a report', desc: 'Executive-ready summaries' },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8 animate-fade-up">
      {/* Welcome */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Welcome back <span className="text-gradient">👋</span>
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Here is an overview of your legal intelligence workspace.
          </p>
        </div>
        <Badge tone="warning"><ShieldCheck size={12} aria-hidden /> Demo workspace — sample &amp; real data combined</Badge>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Documents analysed" value={analyses.length} icon={<FileText size={20} aria-hidden />} sub={`${documents.length} uploaded in total`} />
        <StatTile label="Avg. risk score" value={avgRisk || '—'} icon={<Radar size={20} aria-hidden />} tone={avgRisk >= 65 ? 'danger' : avgRisk >= 35 ? 'warning' : 'success'} sub={analyses.length ? 'Across all analyses' : 'No analyses yet'} />
        <StatTile label="High risk findings" value={highRisks} icon={<AlertTriangle size={20} aria-hidden />} tone={highRisks > 0 ? 'danger' : 'success'} sub="Across all documents" />
        <StatTile label="Compliance score" value={`${compliancePct}%`} icon={<ListChecks size={20} aria-hidden />} tone={compliancePct >= 80 ? 'success' : compliancePct >= 40 ? 'warning' : 'danger'} sub={`${completed}/${tasks.length} tasks complete`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Compliance overview */}
        <Card className="p-6">
          <SectionHeading title="Compliance overview" />
          {tasks.length === 0 ? (
            <EmptyState icon={<ListChecks size={22} />} title="No compliance tasks" description="Add tasks in the Compliance Engine to track your checklist here." action={<Link to="/compliance"><Button variant="secondary">Open Compliance Engine</Button></Link>} />
          ) : (
            <div className="flex flex-col items-center gap-5">
              <DonutChart value={compliancePct} label="Checklist completion" tone={compliancePct >= 80 ? 'success' : compliancePct >= 40 ? 'warning' : 'danger'} />
              <div className="w-full space-y-2">
                {upcoming.length === 0 ? (
                  <p className="text-center text-sm text-emeraldx-400">All tasks complete — great work!</p>
                ) : (
                  upcoming.map((t) => (
                    <div key={t.id} className="flex items-center justify-between rounded-xl bg-white/[0.03] px-3.5 py-2.5 text-sm">
                      <span className="truncate text-slate-300">{t.title}</span>
                      <span className="ml-3 shrink-0 text-xs text-slate-500">{formatDate(t.due_date)}</span>
                    </div>
                  ))
                )}
              </div>
              <Link to="/compliance" className="w-full"><Button variant="secondary" className="w-full">Open Compliance Engine <ArrowRight size={15} /></Button></Link>
            </div>
          )}
        </Card>

        {/* Risk overview */}
        <Card className="p-6 lg:col-span-2">
          <SectionHeading title="Risk overview" subtitle="Distribution of risk findings across your analysed documents." />
          {allRisks.length === 0 ? (
            <EmptyState icon={<Radar size={22} />} title="No risk data yet" description="Upload and analyse a document to populate the risk overview." action={<Link to="/documents"><Button variant="secondary">Go to Document Intelligence</Button></Link>} />
          ) : (
            <div className="space-y-6">
              <RiskRadar risks={allRisks} />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="glass rounded-xl p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Activity (last 7 days)</p>
                  <BarSeries data={weekly} />
                </div>
                <div className="glass rounded-xl p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Risk by level</p>
                  <div className="mt-4 space-y-3">
                    {(['high', 'medium', 'low'] as const).map((lvl) => {
                      const count = allRisks.filter((r) => r.level === lvl).length;
                      const pct = allRisks.length ? (count / allRisks.length) * 100 : 0;
                      const color = lvl === 'high' ? '#F43F5E' : lvl === 'medium' ? '#F59E0B' : '#10B981';
                      return (
                        <div key={lvl}>
                          <div className="flex justify-between text-xs text-slate-400">
                            <span className="capitalize">{lvl} risk</span>
                            <span>{count}</span>
                          </div>
                          <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <Link to="/radar" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-300 hover:text-brand-200">
                    Open Legal Risk Radar <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent documents */}
        <Card className="p-6">
          <SectionHeading title="Recent documents" action={<Link to="/documents" className="text-xs font-semibold text-brand-300 hover:text-brand-200">View all</Link>} />
          {documents.length === 0 ? (
            <EmptyState icon={<FileText size={22} />} title="No documents yet" description="Upload a PDF or TXT file to see it analysed here." action={<Link to="/documents"><Button variant="secondary">Upload a document</Button></Link>} />
          ) : (
            <ul className="divide-y divide-white/[0.05]">
              {documents.slice(0, 5).map((d) => {
                const analysis = analyses.find((a) => a.document_id === d.id);
                return (
                  <li key={d.id}>
                    <Link to="/documents" className="flex items-center gap-3.5 px-1 py-3.5 transition-colors hover:bg-white/[0.02]">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300" aria-hidden>
                        <FileText size={18} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">{d.name}</p>
                        <p className="text-xs text-slate-500">{timeAgo(d.created_at)}</p>
                      </div>
                      {analysis ? (
                        <Badge tone={analysis.risk_level === 'high' ? 'danger' : analysis.risk_level === 'medium' ? 'warning' : 'success'}>
                          {analysis.risk_level} risk
                        </Badge>
                      ) : (
                        <Badge>Not analysed</Badge>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* Recent activity */}
        <Card className="p-6">
          <SectionHeading title="Recent activity" />
          {activities.length === 0 ? (
            <EmptyState icon={<Clock size={22} />} title="Nothing here yet" description="Your platform activity will appear here as you use the tools." />
          ) : (
            <ul className="space-y-3">
              {activities.slice(0, 6).map((a) => (
                <li key={a.id} className="flex items-start gap-3 rounded-xl bg-white/[0.03] px-4 py-3">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-gradient-to-r from-brand-400 to-violetx-500" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-200">{a.title}</p>
                    {a.detail && <p className="truncate text-xs text-slate-500">{a.detail}</p>}
                  </div>
                  <span className="shrink-0 text-[11px] text-slate-500">{timeAgo(a.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Quick actions */}
      <div>
        <SectionHeading title="Quick actions" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((qa) => (
            <Link key={qa.to} to={qa.to}>
              <Card className="group h-full p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-500/30">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/20 to-violetx-600/20 text-brand-300" aria-hidden>
                  <qa.icon size={19} />
                </div>
                <div className="mt-3.5 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">{qa.label}</h3>
                  <ArrowRight size={15} className="text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-300" aria-hidden />
                </div>
                <p className="mt-1 text-xs text-slate-500">{qa.desc}</p>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Assistant teaser */}
      <Card strong className="relative overflow-hidden p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violetx-600/25 blur-[80px]" aria-hidden />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violetx-600 text-white shadow-glow" aria-hidden>
              <Sparkles size={22} />
            </span>
            <div>
              <h3 className="text-lg font-bold text-white">Have a legal question?</h3>
              <p className="mt-1 max-w-md text-sm text-slate-400">
                The AI Legal Assistant can explain fundamental rights, consumer complaints, contracts, employment law, IP and data privacy in plain English.
              </p>
            </div>
          </div>
          <Link to="/assistant"><Button>Start asking <ArrowRight size={15} /></Button></Link>
        </div>
      </Card>
    </div>
  );
}
