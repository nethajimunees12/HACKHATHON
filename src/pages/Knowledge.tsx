import { useMemo, useState } from 'react';
import { Library, Search, BookOpen, Scale, Briefcase, ShieldCheck, FileText, Home, Gavel, Building2, ChevronDown } from 'lucide-react';
import { Card, Badge, EmptyState, SectionHeading } from '@/components/ui';

interface Resource {
  id: string;
  title: string;
  category: string;
  readTime: string;
  icon: typeof Scale;
  summary: string;
  points: string[];
}

const RESOURCES: Resource[] = [
  {
    id: 'fundamental-rights',
    title: 'Fundamental Rights under the Indian Constitution',
    category: 'Constitutional Law',
    readTime: '6 min read',
    icon: Scale,
    summary: 'The six groups of fundamental rights, who they protect against, and how to enforce them through the writ jurisdiction of the High Courts and Supreme Court.',
    points: [
      'Right to Equality (Arts. 14-18): equality before the law for all persons, not just citizens.',
      'Right to Freedom (Arts. 19-22): speech, assembly, movement, and protections on arrest and detention.',
      'Right against Exploitation (Arts. 23-24): bans trafficking, forced labour and hazardous child labour.',
      'Freedom of Religion (Arts. 25-28) and Cultural & Educational Rights (Arts. 29-30).',
      'Enforcement: writ petitions under Article 226 (High Courts) or Article 32 (Supreme Court).',
    ],
  },
  {
    id: 'consumer-rights',
    title: 'Consumer Protection Act, 2019 — A Practical Guide',
    category: 'Consumer Law',
    readTime: '5 min read',
    icon: ShieldCheck,
    summary: 'Your six consumer rights, the three-tier commission structure with pecuniary limits, how to file a complaint online, and how e-commerce platforms are covered.',
    points: [
      'Six rights: safety, information, choice, being heard, redressal, and awareness.',
      'District Commission up to ₹50 lakh; State up to ₹2 crore; National above ₹2 crore.',
      'File online at edaakhil.nic.in with invoice, written complaint and relief sought.',
      'E-commerce: both seller and platform can be liable for failures.',
      'Limitation period: generally 2 years from the cause of action.',
    ],
  },
  {
    id: 'contract-basics',
    title: 'What Makes a Contract Valid in India',
    category: 'Contract Law',
    readTime: '5 min read',
    icon: FileText,
    summary: 'The essentials of a binding contract under the Indian Contract Act, 1872, common void agreements, and the remedies available on breach.',
    points: [
      'Essentials: offer + acceptance, lawful consideration, capacity, free consent, lawful object.',
      'A minor\u2019s agreement is void ab initio (Mohori Bibee principle).',
      'Section 74: only genuine pre-estimates of loss are recoverable, not penalties.',
      'Remedies: damages (s.73), specific performance, injunction, rescission.',
      'Written and signed agreements are far easier to prove than oral ones.',
    ],
  },
  {
    id: 'employment-law',
    title: 'Employment Law Essentials for Employees',
    category: 'Employment Law',
    readTime: '7 min read',
    icon: Briefcase,
    summary: 'Wages, termination, gratuity, maternity benefits, and POSH rights — the core statutes every Indian employee should know.',
    points: [
      'Wages must be paid on time and never below the notified minimum wage.',
      'Gratuity: 15 days\u2019 wages per completed year after 5 years of continuous service.',
      'Maternity Benefit Act: 26 weeks paid leave for the first two children.',
      'POSH Act: Internal Committee mandatory for workplaces with 10+ employees.',
      'Termination: check your appointment letter, then escalate to the labour commissioner.',
    ],
  },
  {
    id: 'ip-rights',
    title: 'Trademarks, Copyright and Patents — Which One Do You Need?',
    category: 'Intellectual Property',
    readTime: '6 min read',
    icon: Gavel,
    summary: 'The four main IP rights in India, what each protects, how long protection lasts, and what cannot be protected.',
    points: [
      'Trademark: brand names and logos; 10 years, renewable indefinitely.',
      'Copyright: automatic on creation for original works; life + 60 years.',
      'Patent: 20 years for novel, non-obvious inventions; software per se is excluded.',
      'Design: product appearance; 10 + 5 years.',
      'Search the IP India register before adopting a brand name.',
    ],
  },
  {
    id: 'dpdp-act',
    title: 'The DPDP Act, 2023 and Your Personal Data',
    category: 'Data Privacy',
    readTime: '5 min read',
    icon: ShieldCheck,
    summary: 'How India\u2019s new data protection law governs consent, your rights as a data principal, and the duties of organisations that handle your data.',
    points: [
      'Processing generally requires free, specific, informed, unambiguous consent.',
      'Your rights: access, correction, erasure, grievance redressal, nomination.',
      'Fiduciary duties: notice, security safeguards, deletion when no longer needed.',
      'Children\u2019s data: no tracking or targeted advertising directed at children.',
      'Penalties up to ₹250 crore for security safeguard failures.',
    ],
  },
  {
    id: 'tenant-rights',
    title: 'Tenant and Landlord Rights Explained',
    category: 'Property & Tenancy',
    readTime: '5 min read',
    icon: Home,
    summary: 'Deposits, eviction protections, rent increases and repairs — what tenants and landlords can and cannot do under Indian tenancy frameworks.',
    points: [
      'Model Tenancy Act: deposit capped at 2 months\u2019 rent for residential premises.',
      'No self-help eviction — a court/authority order is required.',
      'Rent increases must follow the agreement\u2019s terms.',
      'Basic habitability (water, power, safety) generally rests with the landlord.',
      'Escalate to the local Rent Authority where available, else civil court.',
    ],
  },
  {
    id: 'starting-business',
    title: 'Choosing a Business Structure in India',
    category: 'Business & Corporate',
    readTime: '6 min read',
    icon: Building2,
    summary: 'Proprietorship vs partnership vs LLP vs private limited company — liability, compliance load, and the SPICe+ incorporation flow.',
    points: [
      'Proprietorship: simplest, but unlimited personal liability.',
      'LLP: limited liability with flexible governance; needs 2 designated partners.',
      'Private limited: best for fundraising; heaviest compliance.',
      'SPICe+ bundles incorporation with PAN, TAN and EPFO/ESIC registration.',
      'Post-incorporation: auditor within 90 days; INC-20A commencement filing.',
    ],
  },
];

const CATEGORIES = ['All', ...new Set(RESOURCES.map((r) => r.category))];

export default function Knowledge() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RESOURCES.filter((r) => {
      const matchesCat = category === 'All' || r.category === category;
      const matchesQuery = !q || r.title.toLowerCase().includes(q) || r.summary.toLowerCase().includes(q) || r.points.some((p) => p.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [query, category]);

  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Legal Knowledge Center</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            Plain-English explainers on Indian law topics, curated for learning. General information only — not legal advice.
          </p>
        </div>
        <Badge tone="brand"><Library size={12} aria-hidden /> {RESOURCES.length} explainers</Badge>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics — e.g. trademark, eviction, consent…"
            className="focus-ring w-full rounded-xl border border-white/10 bg-white/[0.05] py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500"
            aria-label="Search knowledge resources"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={`focus-ring rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                category === c ? 'border-brand-500/50 bg-brand-500/15 text-white' : 'border-white/10 bg-white/[0.04] text-slate-400 hover:text-white'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={22} />}
          title="No matching resources"
          description={`Nothing found for "${query}" in ${category}. Try a different keyword or category.`}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => {
            const open = openId === r.id;
            return (
              <Card key={r.id} className="overflow-hidden p-0">
                <button
                  onClick={() => setOpenId(open ? null : r.id)}
                  className="focus-ring flex w-full items-start gap-4 p-5 text-left"
                  aria-expanded={open}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/20 to-violetx-600/20 text-brand-300" aria-hidden>
                    <r.icon size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-white">{r.title}</span>
                      <Badge tone="brand">{r.category}</Badge>
                    </span>
                    <span className="mt-1.5 block text-xs leading-relaxed text-slate-400">{r.summary}</span>
                    <span className="mt-2 block text-[11px] text-slate-500">{r.readTime}</span>
                  </span>
                  <ChevronDown size={18} className={`shrink-0 text-brand-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden />
                </button>
                <div className={`grid transition-all duration-300 ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <div className="overflow-hidden">
                    <div className="border-t border-white/[0.06] px-5 py-4 pl-[4.75rem]">
                      <ul className="space-y-2.5">
                        {r.points.map((p, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" aria-hidden />
                            {p}
                          </li>
                        ))}
                      </ul>
                      <p className="mt-4 text-[11px] text-slate-500">
                        General information for education — verify current law with a qualified advocate before relying on it.
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <SectionHeading
        title="Learning path tip"
        subtitle="Start with the topic closest to your situation, then use the AI Legal Assistant to ask follow-up questions — it draws on the same demo knowledge base."
      />
    </div>
  );
}
