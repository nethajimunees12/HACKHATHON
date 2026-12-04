import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Scale, ShieldCheck, LayoutDashboard, MessageSquareText, FileText, ListChecks,
  AlertTriangle, FileBarChart2, Settings, GitCompare, Library, Radar, Menu, X, Bell,
} from 'lucide-react';
import { useStore } from '@/lib/store';
import { scrollToSection } from '@/lib/scroll';
import { Badge } from '@/components/ui';
import { useEffect } from 'react';

export function BrandMark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'h-7 w-7', md: 'h-9 w-9', lg: 'h-11 w-11' };
  const icons = { sm: 16, md: 20, lg: 24 };
  return (
    <span className={`inline-flex ${sizes[size]} items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violetx-600 shadow-glow`} aria-hidden>
      <Scale size={icons[size]} className="text-white" />
    </span>
  );
}

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/assistant', label: 'AI Legal Assistant', icon: MessageSquareText },
  { to: '/documents', label: 'Document Intelligence', icon: FileText },
  { to: '/compliance', label: 'Compliance Engine', icon: ListChecks },
  { to: '/risk', label: 'Risk Detection', icon: AlertTriangle },
  { to: '/radar', label: 'Legal Risk Radar', icon: Radar },
  { to: '/compare', label: 'Document Comparison', icon: GitCompare },
  { to: '/knowledge', label: 'Knowledge Center', icon: Library },
  { to: '/reports', label: 'Report Generator', icon: FileBarChart2 },
  { to: '/settings', label: 'Profile & Settings', icon: Settings },
];

export function MarketingHeader() {
  const [open, setOpen] = useState(false);
  const links = [
    { href: '#features', label: 'Features' },
    { href: '#how-it-works', label: 'How it works' },
    { href: '#stats', label: 'Statistics' },
    { href: '#security', label: 'Security' },
    { href: '#faq', label: 'FAQ' },
  ];
  const go = (href: string, then?: () => void) => {
    // let the mobile menu close before scrolling so the section is visible
    requestAnimationFrame(() => scrollToSection(href));
    then?.();
  };
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.06] bg-navy-950/80 backdrop-blur-xl no-print">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="focus-ring flex items-center gap-2.5 rounded-lg" aria-label="LegalMind AI home">
          <BrandMark />
          <span className="text-lg font-bold tracking-tight text-white">LegalMind <span className="text-gradient">AI</span></span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {links.map((l) => (
            <button
              key={l.href}
              onClick={() => go(l.href)}
              className="focus-ring rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:text-white"
            >
              {l.label}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="focus-ring hidden rounded-xl bg-gradient-to-r from-brand-500 to-violetx-600 px-4 py-2 text-sm font-semibold text-white shadow-glow transition-all hover:brightness-110 sm:inline-flex">
            Open Dashboard
          </Link>
          <button className="focus-ring rounded-lg p-2 text-slate-300 lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-white/[0.06] bg-navy-950/95 px-4 py-4 lg:hidden" aria-label="Mobile">
          {links.map((l) => (
            <button
              key={l.href}
              onClick={() => go(l.href, () => setOpen(false))}
              className="focus-ring block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-white/5"
            >
              {l.label}
            </button>
          ))}
          <Link to="/dashboard" onClick={() => setOpen(false)} className="mt-2 block rounded-xl bg-gradient-to-r from-brand-500 to-violetx-600 px-4 py-2.5 text-center text-sm font-semibold text-white">
            Open Dashboard
          </Link>
        </nav>
      )}
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-white/[0.06] bg-navy-950 no-print">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <BrandMark />
              <span className="text-lg font-bold text-white">LegalMind <span className="text-gradient">AI</span></span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              An intelligent legal technology platform for document analysis, compliance tracking and legal awareness. Built for learning and demonstrations.
            </p>
            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              LegalMind AI provides general legal information for educational purposes. It is not a law firm and does not provide legal advice. Always consult a qualified advocate for your specific matter.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Product</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/dashboard" className="text-slate-400 transition-colors hover:text-white">Dashboard</Link></li>
              <li><Link to="/assistant" className="text-slate-400 transition-colors hover:text-white">AI Legal Assistant</Link></li>
              <li><Link to="/documents" className="text-slate-400 transition-colors hover:text-white">Document Intelligence</Link></li>
              <li><Link to="/compliance" className="text-slate-400 transition-colors hover:text-white">Compliance Engine</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Resources</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/knowledge" className="text-slate-400 transition-colors hover:text-white">Knowledge Center</Link></li>
              <li><Link to="/risk" className="text-slate-400 transition-colors hover:text-white">Risk Detection</Link></li>
              <li><Link to="/reports" className="text-slate-400 transition-colors hover:text-white">Report Generator</Link></li>
              <li><Link to="/settings" className="text-slate-400 transition-colors hover:text-white">Settings</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-8 sm:flex-row">
          <p className="text-xs text-slate-500">© {new Date().getFullYear()} LegalMind AI. Demo platform.</p>
          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck size={13} className="text-emeraldx-400" aria-hidden />
            Not legal advice. For education and demonstration only.
          </p>
        </div>
      </div>
    </footer>
  );
}

export function AppLayout() {
  const store = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
    setNotifOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const pendingTasks = store.tasks.filter((t) => t.status === 'pending').length;
  const overdue = store.tasks.filter((t) => t.status === 'pending' && t.due_date && new Date(t.due_date) < new Date()).length;

  const notifications = [
    ...(overdue > 0 ? [{ id: 'overdue', tone: 'danger' as const, text: `${overdue} compliance task${overdue > 1 ? 's' : ''} overdue` }] : []),
    ...(pendingTasks > 0 ? [{ id: 'pending', tone: 'warning' as const, text: `${pendingTasks} compliance task${pendingTasks > 1 ? 's' : ''} pending` }] : []),
    ...(store.analyses.length > 0 ? [{ id: 'analysis', tone: 'brand' as const, text: `Latest analysis: ${store.analyses[0].documents?.name ?? 'document'} (risk ${store.analyses[0].risk_level})` }] : []),
    ...(store.documents.length === 0 ? [{ id: 'nodocs', tone: 'neutral' as const, text: 'No documents yet — upload one to get started' }] : []),
  ];

  const navLinks = (
    <nav className="flex flex-col gap-1" aria-label="Application">
      {NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `focus-ring flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
              isActive
                ? 'bg-gradient-to-r from-brand-500/20 to-violetx-600/10 text-white shadow-[inset_2px_0_0_0_#2563FF]'
                : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
            }`
          }
        >
          <item.icon size={17} aria-hidden />
          {item.label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-navy-950">
      <a
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main-content')?.scrollIntoView({ behavior: 'smooth' });
          document.getElementById('main-content')?.focus();
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:rounded-lg focus:bg-brand-500 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-white/[0.06] bg-navy-900/60 p-5 lg:flex no-print">
        <Link to="/" className="focus-ring mb-8 flex items-center gap-2.5 rounded-lg">
          <BrandMark />
          <div>
            <span className="block text-base font-bold leading-tight text-white">LegalMind <span className="text-gradient">AI</span></span>
            <span className="text-[11px] text-slate-500">Legal intelligence platform</span>
          </div>
        </Link>
        {navLinks}
        <div className="mt-auto">
          <div className="glass rounded-xl p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-amberx-400">
              <ShieldCheck size={14} aria-hidden /> Demo platform
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
              Educational tool. Outputs are illustrative and not legal advice.
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-navy-950/80 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} aria-hidden />
          <aside className="absolute inset-y-0 left-0 w-72 overflow-y-auto border-r border-white/10 bg-navy-900 p-5 animate-fade-in">
            <div className="mb-8 flex items-center justify-between">
              <Link to="/" className="flex items-center gap-2.5">
                <BrandMark />
                <span className="font-bold text-white">LegalMind AI</span>
              </Link>
              <button onClick={() => setSidebarOpen(false)} className="focus-ring rounded-lg p-2 text-slate-400" aria-label="Close menu">
                <X size={20} />
              </button>
            </div>
            {navLinks}
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-1 flex-col lg:pl-72">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-white/[0.06] bg-navy-950/80 px-4 backdrop-blur-xl sm:px-6 no-print">
          <button className="focus-ring rounded-lg p-2 text-slate-300 lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <div className="hidden sm:block" />
          <div className="relative flex items-center gap-3">
            <Badge tone="warning" className="hidden md:inline-flex">Demo data — not legal advice</Badge>
            <div className="relative">
              <button
                className="focus-ring relative rounded-xl p-2 text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white"
                onClick={() => setNotifOpen(!notifOpen)}
                aria-label={`Notifications (${notifications.length})`}
                aria-expanded={notifOpen}
              >
                <Bell size={19} />
                {notifications.length > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rosex-500" aria-hidden />}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-12 w-80 overflow-hidden rounded-xl glass-strong bg-navy-900/95 shadow-card animate-fade-in">
                  <p className="border-b border-white/[0.06] px-4 py-3 text-sm font-semibold text-white">Notifications</p>
                  {notifications.length === 0 ? (
                    <p className="px-4 py-6 text-center text-sm text-slate-400">You're all caught up.</p>
                  ) : (
                    <ul className="max-h-72 overflow-y-auto">
                      {notifications.map((n) => (
                        <li key={n.id} className="border-b border-white/[0.04] px-4 py-3 text-sm text-slate-300 last:border-0">
                          <Badge tone={n.tone} className="mb-1">{n.tone === 'danger' ? 'Urgent' : n.tone === 'warning' ? 'Reminder' : n.tone === 'brand' ? 'Update' : 'Info'}</Badge>
                          <p>{n.text}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
            <Link to="/settings" className="focus-ring flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-white/[0.06]" aria-label="Profile and settings">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violetx-600 text-xs font-bold text-white" aria-hidden>
                LM
              </span>
            </Link>
          </div>
        </header>
        <main id="main-content" className="flex-1 px-4 py-8 sm:px-6 lg:px-10">
          <Outlet context={store} />
        </main>
        <footer className="border-t border-white/[0.06] px-6 py-5 text-center text-xs text-slate-500 no-print">
          LegalMind AI — demo platform for education. Outputs are illustrative and do not constitute legal advice.
        </footer>
      </div>
    </div>
  );
}
