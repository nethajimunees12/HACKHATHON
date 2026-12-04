import type { ReactNode } from 'react';
import { X, AlertTriangle, Loader2, Inbox } from 'lucide-react';
import { useEffect } from 'react';

export function Card({ children, className = '', strong = false }: { children: ReactNode; className?: string; strong?: boolean }) {
  return <div className={`${strong ? 'glass-strong' : 'glass'} rounded-2xl ${className}`}>{children}</div>;
}

export function SectionHeading({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">{title}</h2>
        {subtitle && <p className="text-slate-400 text-sm mt-1 max-w-2xl">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';

const buttonStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-r from-brand-500 to-violetx-600 text-white shadow-glow hover:from-brand-400 hover:to-violetx-500 hover:shadow-[0_0_50px_rgba(37,99,255,0.5)]',
  secondary: 'bg-white/[0.06] border border-white/10 text-slate-100 hover:bg-white/[0.12] hover:border-white/20',
  ghost: 'text-slate-300 hover:text-white hover:bg-white/[0.06]',
  danger: 'bg-rosex-500/15 border border-rosex-500/30 text-rosex-400 hover:bg-rosex-500/25',
  success: 'bg-emeraldx-500/15 border border-emeraldx-500/30 text-emeraldx-400 hover:bg-emeraldx-500/25',
};

export function Button({
  children,
  variant = 'primary',
  className = '',
  onClick,
  type = 'button',
  disabled = false,
  title,
}: {
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  title?: string;
}) {
  return (
    <button
      type={type}
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={`focus-ring inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${buttonStyles[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Badge({ children, tone = 'neutral', className = '' }: { children: ReactNode; tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'brand' | 'violet'; className?: string }) {
  const tones: Record<string, string> = {
    neutral: 'bg-white/[0.07] text-slate-300 border-white/10',
    success: 'bg-emeraldx-500/15 text-emeraldx-400 border-emeraldx-500/30',
    warning: 'bg-amberx-500/15 text-amberx-400 border-amberx-500/30',
    danger: 'bg-rosex-500/15 text-rosex-400 border-rosex-500/30',
    brand: 'bg-brand-500/15 text-brand-300 border-brand-500/30',
    violet: 'bg-violetx-500/15 text-violetx-300 border-violetx-500/30',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function DemoBadge({ label, className = '' }: { label: string; className?: string }) {
  return (
    <Badge tone="warning" className={className}>
      <AlertTriangle size={12} aria-hidden />
      {label}
    </Badge>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-14 text-slate-400" role="status" aria-live="polite">
      <Loader2 className="animate-spin text-brand-400" size={30} aria-hidden />
      {label && <p className="text-sm">{label}</p>}
    </div>
  );
}

export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-14 text-center">
      <div className="rounded-full bg-brand-500/10 p-4 text-brand-400" aria-hidden>{icon}</div>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="max-w-md text-sm text-slate-400">{description}</p>
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-rosex-500/25 bg-rosex-500/[0.06] px-6 py-10 text-center">
      <AlertTriangle className="text-rosex-400" size={28} aria-hidden />
      <p className="text-sm text-slate-300">{message}</p>
      {onRetry && <Button variant="secondary" onClick={onRetry}>Try again</Button>}
    </div>
  );
}

export function Modal({ open, onClose, children, title, wide = false }: { open: boolean; onClose: () => void; children: ReactNode; title: string; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-navy-950/80 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div className={`relative w-full ${wide ? 'max-w-4xl' : 'max-w-lg'} max-h-[88vh] overflow-y-auto rounded-2xl glass-strong bg-navy-900/95 p-6 shadow-card animate-fade-in`}>
        <div className="mb-5 flex items-center justify-between gap-4">
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <button onClick={onClose} className="focus-ring rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-slate-200">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export const inputClass =
  'focus-ring w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors hover:border-white/20';

export function StatTile({ label, value, icon, tone = 'brand', sub }: { label: string; value: string | number; icon: ReactNode; tone?: 'brand' | 'success' | 'warning' | 'danger' | 'violet'; sub?: string }) {
  const tones: Record<string, string> = {
    brand: 'bg-brand-500/15 text-brand-300',
    success: 'bg-emeraldx-500/15 text-emeraldx-400',
    warning: 'bg-amberx-500/15 text-amberx-400',
    danger: 'bg-rosex-500/15 text-rosex-400',
    violet: 'bg-violetx-500/15 text-violetx-300',
  };
  return (
    <Card className="p-5 transition-transform duration-200 hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-bold text-white">{value}</p>
          {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
        </div>
        <div className={`rounded-xl p-2.5 ${tones[tone]}`} aria-hidden>{icon}</div>
      </div>
    </Card>
  );
}
