import { useId } from 'react';
import type { RiskItem } from '@/lib/types';

export function DonutChart({ value, label, tone = 'brand', size = 120 }: { value: number; label: string; tone?: 'brand' | 'success' | 'warning' | 'danger'; size?: number }) {
  const colors: Record<string, string> = {
    brand: '#2563FF',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#F43F5E',
  };
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dash = (Math.min(Math.max(value, 0), 100) / 100) * circumference;
  const gid = useId();
  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={`${label}: ${value} out of 100`}>
        <defs>
          <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colors[tone]} stopOpacity="0.9" />
            <stop offset="100%" stopColor={colors[tone]} stopOpacity="0.5" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="11" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke={`url(#${gid})`}
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          transform="rotate(-90 60 60)"
          style={{ transition: 'stroke-dasharray 0.8s ease' }}
        />
        <text x="60" y="57" textAnchor="middle" fill="#fff" fontSize="24" fontWeight="700">{value}</text>
        <text x="60" y="74" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="10">/ 100</text>
      </svg>
      <p className="text-xs font-medium text-slate-400">{label}</p>
    </div>
  );
}

export function BarSeries({ data, tone = 'brand' }: { data: { label: string; value: number }[]; tone?: 'brand' | 'violet' }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const from = tone === 'brand' ? '#2563FF' : '#8B5CF6';
  const to = tone === 'brand' ? '#7FA9FF' : '#C4B5FD';
  const gid = useId();
  return (
    <div className="flex h-44 items-end gap-3" role="img" aria-label={data.map((d) => `${d.label}: ${d.value}`).join(', ')}>
      {data.map((d) => (
        <div key={d.label} className="group flex flex-1 flex-col items-center gap-2">
          <span className="text-xs font-semibold text-slate-300 opacity-0 transition-opacity group-hover:opacity-100">{d.value}</span>
          <div
            className="w-full max-w-10 rounded-t-lg transition-all duration-500 group-hover:brightness-125"
            style={{
              height: `${Math.max((d.value / max) * 100, 3)}%`,
              background: `linear-gradient(180deg, ${to}, ${from})`,
              minHeight: 6,
            }}
          />
          <span className="text-[11px] text-slate-500">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function RiskRadar({ risks }: { risks: RiskItem[] }) {
  const axes = [
    { key: 'high', label: 'High', color: '#F43F5E' },
    { key: 'medium', label: 'Medium', color: '#F59E0B' },
    { key: 'low', label: 'Low', color: '#10B981' },
  ];
  const counts = axes.map((a) => ({ ...a, count: risks.filter((r) => r.level === a.key).length }));
  const max = Math.max(...counts.map((c) => c.count), 1);

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {counts.map((c) => {
        const pct = (c.count / max) * 100;
        return (
          <div key={c.key} className="glass rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: c.color }}>{c.label} risk</span>
              <span className="text-2xl font-bold text-white">{c.count}</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${Math.max(pct, c.count > 0 ? 8 : 0)}%`, background: c.color, opacity: 0.85 }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ProgressRing({ completed, total }: { completed: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
  const tone = pct >= 80 ? 'success' : pct >= 40 ? 'warning' : 'danger';
  return <DonutChart value={pct} label={`${completed} of ${total} tasks complete`} tone={tone} />;
}
