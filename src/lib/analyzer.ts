import type { Clause, MissingItem, Obligation, RiskItem } from './types';

interface ClausePattern {
  title: string;
  keywords: RegExp;
  explanation: string;
}

const CLAUSE_PATTERNS: ClausePattern[] = [
  {
    title: 'Termination',
    keywords: /terminat|terminate this agreement|either party may end|notice period/i,
    explanation:
      'Sets out how and when the agreement can be ended, and how much notice each side must give. Check whether the notice period is long enough for you to find a replacement or recover your position.',
  },
  {
    title: 'Payment Terms',
    keywords: /payment|invoice|fee|consideration|price|shall pay/i,
    explanation:
      'Describes what is paid, when, and how. Look for unclear due dates, penalties for late payment, and who bears taxes or transaction costs.',
  },
  {
    title: 'Confidentiality',
    keywords: /confidential|non-disclos|nda|trade secret|shall not disclose/i,
    explanation:
      'Restricts sharing of sensitive information. Check how long the duty lasts, what counts as confidential, and whether the carve-outs (public knowledge, court orders) are reasonable.',
  },
  {
    title: 'Intellectual Property',
    keywords: /intellectual property|copyright|trademark|patent|ownership of work|moral rights/i,
    explanation:
      'Decides who owns work product and inventions. Make sure you keep rights to anything you need after the relationship ends.',
  },
  {
    title: 'Indemnification',
    keywords: /indemnif|hold harmless|compensate for losses/i,
    explanation:
      'One side agrees to cover the other\u2019s losses from specific events. Watch for clauses that make you cover the other party even for their own negligence.',
  },
  {
    title: 'Limitation of Liability',
    keywords: /liabilit|liable|damages|limitation of liab|consequential/i,
    explanation:
      'Caps how much each side can be charged if something goes wrong. An uncapped or one-sided cap can shift nearly all risk onto you.',
  },
  {
    title: 'Governing Law & Jurisdiction',
    keywords: /governed by|governing law|jurisdiction|courts of|arbitrat/i,
    explanation:
      'Names which law applies and where disputes are heard. If it is a distant city or country, enforcing your rights becomes more expensive.',
  },
  {
    title: 'Non-Compete / Exclusivity',
    keywords: /non-compete|noncompete|exclusiv|shall not compete|sole provider/i,
    explanation:
      'Limits you from working with competitors or other providers. Broad or indefinite restrictions can seriously limit your future options.',
  },
  {
    title: 'Force Majeure',
    keywords: /force majeure|act of god|events beyond.{0,20}control/i,
    explanation:
      'Suspends obligations during extraordinary events. Check whether it is mutual and what notice is required.',
  },
  {
    title: 'Data Protection',
    keywords: /personal data|data protection|privacy|dpdp|gdpr|data process/i,
    explanation:
      'Covers how personal information is handled. Verify that the protections match your obligations under applicable data-protection law.',
  },
  {
    title: 'Dispute Resolution',
    keywords: /dispute|mediation|escalat|settlement/i,
    explanation:
      'Sets the process for resolving disagreements before or instead of court action.',
  },
  {
    title: 'Auto-Renewal',
    keywords: /auto.?renew|automatic.?renew|renewal term|shall renew/i,
    explanation:
      'The agreement renews itself unless you cancel by a deadline. Missing that deadline can lock you into another full term.',
  },
];

const HIGH_RISK_PATTERNS: { pattern: RegExp; item: Omit<RiskItem, 'level'> }[] = [
  {
    pattern: /unlimited liability|without limitation of liab/i,
    item: {
      title: 'Unlimited liability exposure',
      impact: 'You could be held responsible for losses of any size, including amounts far beyond the value of the contract.',
      action: 'Negotiate a clear liability cap, ideally tied to the fees paid or a fixed amount.',
    },
  },
  {
    pattern: /irrevocabl(y|e).{0,40}(waiv|surrender|assign)/i,
    item: {
      title: 'Irrevocable waiver or assignment of rights',
      impact: 'You permanently give up rights that may be valuable later, with no mechanism to take them back.',
      action: 'Ask for the waiver to be limited in scope, time, or revocable on notice.',
    },
  },
  {
    pattern: /sole discretion|at its (sole|absolute) discretion/i,
    item: {
      title: 'One-sided discretionary powers',
      impact: 'The other party can make binding decisions (e.g. withhold payment or approval) without any obligation to act fairly.',
      action: 'Request an objective standard (e.g. "acting reasonably") for every discretionary power.',
    },
  },
  {
    pattern: /penalt(y|ies).{0,60}(per day|per week|daily|0\.\d%|per annum)/i,
    item: {
      title: 'Heavy penalty for delays',
      impact: 'Delay-related charges can accumulate quickly and may exceed the actual harm caused.',
      action: 'Cap delay penalties at a percentage of total contract value and add a cure period.',
    },
  },
  {
    pattern: /non-?refundable/i,
    item: {
      title: 'Non-refundable payments',
      impact: 'Money already paid cannot be recovered even if the service is not delivered as expected.',
      action: 'Ask for pro-rata refunds on termination or for non-performance.',
    },
  },
  {
    pattern: /terminat\w*.{0,60}(without (cause|reason)|for convenience|at any time)/i,
    item: {
      title: 'Termination without cause at any time',
      impact: 'The other party can end the agreement suddenly, disrupting your plans or income with minimal recourse.',
      action: 'Negotiate a minimum term and a notice period with compensation on early termination.',
    },
  },
  {
    pattern: /unilateral(ly)? (modify|amend|change)/i,
    item: {
      title: 'Unilateral modification rights',
      impact: 'The other party can change the terms (e.g. pricing or scope) without your agreement.',
      action: 'Require written amendments signed by both parties.',
    },
  },
];

const MEDIUM_RISK_PATTERNS: { pattern: RegExp; item: Omit<RiskItem, 'level'> }[] = [
  {
    pattern: /indemnif/i,
    item: {
      title: 'Indemnification obligation present',
      impact: 'You may have to compensate the other party for losses arising from specific events, which can be costly if broad.',
      action: 'Narrow the indemnity to third-party claims caused by your own breach, and make it mutual where possible.',
    },
  },
  {
    pattern: /exclusiv|non-?compete|shall not compete/i,
    item: {
      title: 'Exclusivity or non-compete restriction',
      impact: 'Limits your ability to work with others in the same space during and possibly after the agreement.',
      action: 'Limit it to a defined field, geography, and duration; consider compensation for the restriction.',
    },
  },
  {
    pattern: /arbitrat/i,
    item: {
      title: 'Mandatory arbitration clause',
      impact: 'Disputes go to a private arbitrator instead of court, which limits appeal options; costs depend on the venue and rules chosen.',
      action: 'Check the arbitrator selection process, seat, and cost-sharing; ensure it is mutual.',
    },
  },
  {
    pattern: /auto.?renew|automatic(ally)? renew/i,
    item: {
      title: 'Auto-renewal clause',
      impact: 'The agreement renews automatically unless you cancel by a specific deadline, which is easy to miss.',
      action: 'Diarise the cancellation deadline well in advance and confirm the required notice format.',
    },
  },
  {
    pattern: /confidential/i,
    item: {
      title: 'Broad confidentiality obligations',
      impact: 'Overly wide confidentiality terms can restrict everyday business activities and information sharing.',
      action: 'Ensure standard carve-outs for public knowledge, independently developed information, and legal requirements.',
    },
  },
  {
    pattern: /assign\w* (this agreement|its rights)/i,
    item: {
      title: 'Assignment permitted',
      impact: 'The other party may transfer the agreement to a third party you have not vetted.',
      action: 'Require consent before assignment, except to a group company or successor.',
    },
  },
];

const LOW_RISK_PATTERNS: { pattern: RegExp; item: Omit<RiskItem, 'level'> }[] = [
  {
    pattern: /force majeure/i,
    item: {
      title: 'Force majeure clause present',
      impact: 'Generally protective: obligations are suspended during genuinely extraordinary events.',
      action: 'Confirm it is mutual and requires reasonable notice.',
    },
  },
  {
    pattern: /governed by|governing law/i,
    item: {
      title: 'Governing law specified',
      impact: 'Predictable: you know which law applies and where disputes would be heard.',
      action: 'Confirm the chosen jurisdiction is one where you can practically enforce your rights.',
    },
  },
  {
    pattern: /notice period/i,
    item: {
      title: 'Notice period defined',
      impact: 'Protective: both sides get formal warning before major changes or termination.',
      action: 'Check the length is workable for your situation.',
    },
  },
];

const OBLIGATION_PATTERNS: { pattern: RegExp; title: string; detail: string }[] = [
  {
    pattern: /shall pay|agrees to pay|payment (of|within)|invoice/i,
    title: 'Payment obligation',
    detail: 'A party must make payments by the stated schedule. Record due dates and accepted payment methods.',
  },
  {
    pattern: /shall (deliver|provide|supply|render)|services? (include|consist)/i,
    title: 'Delivery / performance obligation',
    detail: 'Specific goods or services must be delivered or performed. Confirm scope, quality standards, and timelines.',
  },
  {
    pattern: /shall (maintain|keep).{0,30}confidential|shall not disclose/i,
    title: 'Confidentiality obligation',
    detail: 'Sensitive information must be protected and not shared. Limit access to those who need it.',
  },
  {
    pattern: /shall (comply|adhere)|in accordance with (applicable )?law/i,
    title: 'Legal compliance obligation',
    detail: 'The parties must follow applicable laws and regulations. Identify which specific laws are referenced.',
  },
  {
    pattern: /shall (insure|maintain insurance)/i,
    title: 'Insurance obligation',
    detail: 'A party must carry specified insurance cover. Verify current policies meet the stated limits.',
  },
  {
    pattern: /shall (report|notify|inform)/i,
    title: 'Notification obligation',
    detail: 'Certain events must be reported within a set time. Note what triggers notice and the deadline.',
  },
];

const MISSING_CHECKS: { pattern: RegExp; item: MissingItem }[] = [
  {
    pattern: /terminat/i,
    item: {
      title: 'No termination clause detected',
      detail: 'The document does not appear to describe how the agreement ends. Without this, exit can become disputed.',
    },
  },
  {
    pattern: /payment|fee|price|consideration/i,
    item: {
      title: 'No payment terms detected',
      detail: 'No clear pricing or payment schedule was found. Confirm amounts and deadlines are agreed in writing.',
    },
  },
  {
    pattern: /confidential/i,
    item: {
      title: 'No confidentiality clause detected',
      detail: 'If sensitive information will be shared, a confidentiality clause is usually expected.',
    },
  },
  {
    pattern: /governing law|jurisdiction|dispute/i,
    item: {
      title: 'No dispute resolution or governing law detected',
      detail: 'Without this, parties may disagree about which courts apply if a dispute arises.',
    },
  },
  {
    pattern: /liabilit|indemnif/i,
    item: {
      title: 'No liability allocation detected',
      detail: 'The document does not clearly state who bears responsibility if something goes wrong.',
    },
  },
  {
    pattern: /sign|signature|executed|dated/i,
    item: {
      title: 'No signature / dating block detected',
      detail: 'An unsigned or undated document may not be enforceable as a binding agreement.',
    },
  },
];

const SECTION_HEADINGS = ['recital', 'definitions', 'scope', 'obligation', 'term', 'payment', 'warrant', 'liabilit', 'confidential', 'termination', 'govern', 'signature', 'witness'];

function extractSentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.;!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20 && s.length < 600);
}

function summarize(text: string): string {
  const sentences = extractSentences(text);
  if (sentences.length === 0) {
    const words = text.trim().split(/\s+/).length;
    return `The document contains approximately ${words} words of free-form text without clear sentence structure, so a structured summary could not be produced.`;
  }
  const scored = sentences.map((s, i) => {
    let score = 0;
    if (i === 0) score += 3;
    if (i === 1) score += 1;
    if (/agreement|contract|parties|party|hereby/i.test(s)) score += 2;
    if (/shall|agree|term|payment|obligation/i.test(s)) score += 1;
    return { s, score, i };
  });
  const top = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.s.replace(/^(?=\w)/, ''));
  return top.join(' ');
}

export interface AnalysisResult {
  summary: string;
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  clauses: Clause[];
  risks: RiskItem[];
  obligations: Obligation[];
  missingInfo: MissingItem[];
}

export function analyzeText(text: string): AnalysisResult {
  const working = text.replace(/\u00a0/g, ' ').slice(0, 400_000);
  const clauses: Clause[] = [];
  for (const p of CLAUSE_PATTERNS) {
    const idx = working.search(p.keywords);
    if (idx >= 0) {
      const snippet = working.slice(idx, idx + 220).replace(/\s+/g, ' ').trim();
      clauses.push({ title: p.title, text: snippet, explanation: p.explanation });
    }
  }

  const risks: RiskItem[] = [];
  for (const h of HIGH_RISK_PATTERNS) {
    const m = working.match(h.pattern);
    if (m) risks.push({ ...h.item, level: 'high', excerpt: working.slice(Math.max(0, m.index! - 40), m.index! + m[0].length + 40).replace(/\s+/g, ' ').trim() });
  }
  for (const m of MEDIUM_RISK_PATTERNS) {
    const match = working.match(m.pattern);
    if (match) risks.push({ ...m.item, level: 'medium' });
  }
  for (const l of LOW_RISK_PATTERNS) {
    const match = working.match(l.pattern);
    if (match) risks.push({ ...l.item, level: 'low' });
  }

  const obligations: Obligation[] = [];
  for (const o of OBLIGATION_PATTERNS) {
    if (o.pattern.test(working)) {
      obligations.push({ title: o.title, detail: o.detail });
    }
  }

  const missingInfo = MISSING_CHECKS.filter((c) => !c.pattern.test(working)).map((c) => c.item);

  const highCount = risks.filter((r) => r.level === 'high').length;
  const mediumCount = risks.filter((r) => r.level === 'medium').length;
  const lowCount = risks.filter((r) => r.level === 'low').length;
  const wordCount = Math.max(working.trim().split(/\s+/).filter(Boolean).length, 1);
  const density = (highCount * 3 + mediumCount * 1.5 + lowCount * 0.5) * (600 / wordCount);
  const missingPenalty = missingInfo.length * 4;
  const rawScore = 18 + Math.min(60, density * 10) + missingPenalty;
  const riskScore = Math.max(5, Math.min(95, Math.round(rawScore)));
  const riskLevel: AnalysisResult['riskLevel'] = riskScore >= 65 ? 'high' : riskScore >= 35 ? 'medium' : 'low';

  return {
    summary: summarize(text),
    riskScore,
    riskLevel,
    clauses,
    risks,
    obligations,
    missingInfo,
  };
}

export function explainClauseText(clauseText: string): string {
  const working = clauseText.replace(/\s+/g, ' ').trim();
  for (const p of CLAUSE_PATTERNS) {
    if (p.keywords.test(working)) {
      return p.explanation;
    }
  }
  const sentences = extractSentences(working);
  if (sentences.length > 0) {
    return `In simple terms: this section says the following — ${sentences[0].toLowerCase().replace(/\.$/, '')}. Read it together with the rest of the document, since other sections may change what this one means.`;
  }
  return 'No complex legal language was detected in this text. It appears to be straightforward wording, but confirm with a qualified lawyer before relying on it.';
}

export function looksLikeLegalDoc(name: string, text: string): boolean {
  const legalHints = /agreement|contract|terms|policy|deed|notice|licence|license|memorandum|nda|lease|will|affidavit|invoice|letter/i;
  return legalHints.test(name) || /party|parties|hereby|whereas|shall|agreement/i.test(text.slice(0, 3000));
}

export function isStructuredDoc(text: string): boolean {
  return SECTION_HEADINGS.some((h) => new RegExp(h, 'i').test(text.slice(0, 4000)));
}
