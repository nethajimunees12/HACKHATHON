/**
 * AI service abstraction.
 *
 * If a real AI endpoint is configured via VITE_AI_API_URL (a server-side,
 * secure endpoint — never a raw provider key in the frontend), the assistant
 * will call it. Otherwise it falls back to an honest, clearly-labelled DEMO
 * knowledge base covering Indian law basics.
 *
 * IMPORTANT: demo responses are general legal information, NOT legal advice,
 * and never invent citations.
 */

export interface AssistantReply {
  content: string;
  source: 'live-api' | 'demo';
}

const DEMO_LABEL = 'Demo mode response — general legal information for learning purposes, not legal advice. For your specific situation, consult a qualified advocate.';

interface KnowledgeEntry {
  keywords: RegExp;
  answer: string;
}

const KNOWLEDGE: KnowledgeEntry[] = [
  {
    keywords: /fundamental right|article 14|article 19|article 21|equality|constitution.*right|right.*constitution/i,
    answer: `**Fundamental Rights (Indian Constitution)**

The Constitution guarantees six groups of fundamental rights:

1. **Right to Equality (Articles 14-18)** — the State cannot deny any person equality before the law. Article 14 also applies to non-citizens.
2. **Right to Freedom (Articles 19-22)** — includes freedom of speech, assembly, movement, and residence (Article 19), plus protection in criminal matters (Articles 20-22), such as the right against self-incrimination.
3. **Right against Exploitation (Articles 23-24)** — prohibits human trafficking, forced labour, and child labour in hazardous work.
4. **Right to Freedom of Religion (Articles 25-28)** — freedom of conscience and the right to profess, practise, and propagate religion.
5. **Cultural and Educational Rights (Articles 29-30)** — protection of minority languages, script, and culture, and the right to establish educational institutions.
6. **Right to Constitutional Remedies (Article 32)** — Dr. Ambedkar called this "the heart and soul of the Constitution": you can move the Supreme Court directly to enforce your fundamental rights.

**How to enforce them:** approach the High Court under Article 226 or the Supreme Court under Article 32 through a writ petition (habeas corpus, mandamus, prohibition, certiorari, or quo warranto).

Remember: fundamental rights are primarily enforceable against the State and its instrumentalities, not always against private individuals.`,
  },
  {
    keywords: /consumer|defect|deficien|refund|warrant(y|ies)|consumer court|consumer forum/i,
    answer: `**Consumer Rights (Consumer Protection Act, 2019)**

Your six main consumer rights:
- Right to safety against hazardous goods and services
- Right to be informed about quality, quantity, and price
- Right to choose from a variety of goods and services
- Right to be heard and represented
- Right to seek redressal for unfair trade practices or exploitation
- Right to consumer awareness and education

**Where to complain ( pecuniary limits under the 2019 Act):**
- **District Commission** — claims up to \u20b950 lakh
- **State Commission** — \u20b950 lakh to \u20b92 crore
- **National Commission** — above \u20b92 crore

**How to file:** register at edaakhil.nic.in or file physically with the commission. You need the invoice/bill, a written complaint stating the defect or deficiency, and the relief you seek. There is no strict limitation issue for the first 2 years from the cause of action.

**E-commerce:** the Act covers online marketplaces — you can sue the seller AND the platform where it failed to act on complaints.`,
  },
  {
    keywords: /contract|agreement.*valid|essential.*contract|breach.*contract| indian contract/i,
    answer: `**Contract Basics (Indian Contract Act, 1872)**

For an agreement to become a legally enforceable contract (Section 10), it needs:
1. **Offer and acceptance** — a clear proposal and an unqualified acceptance
2. **Lawful consideration** — something of value exchanged (it can be small, but must exist)
3. **Capacity** — parties must be adults of sound mind (a minor's agreement is void)
4. **Free consent** — no coercion, undue influence, fraud, or misrepresentation (Sections 14-22)
5. **Lawful object** — the purpose must not be illegal or against public policy
6. **Not expressly declared void** — e.g. wagering agreements are void

**On breach:** remedies include damages (Section 73), specific performance (under the Specific Relief Act, 1963), injunction, and rescission. Reasonable notice periods and liquidated damages clauses are generally upheld if they are genuine pre-estimates of loss, not penalties (Section 74).

**Tip:** get agreements in writing and signed — even where oral contracts are technically valid, proving terms is much harder.`,
  },
  {
    keywords: /employ|salary|terminat\w* .*job|notice period.*job|leave|hr|workplace|gratuity|provident fund|maternity/i,
    answer: `**Employment Law Essentials (India)**

- **Payment of Wages Act, 1936** — wages must be paid on time (by the 7th of the following month for establishments under 1,000 workers) and cannot be docked arbitrarily.
- **Minimum Wages Act, 1948 / Code on Wages, 2019** — employers cannot pay below the notified minimum wage for your category.
- **Termination** — for non-management roles, the Industrial Disputes Act (and now the Labour Codes being rolled out) requires notice pay or one month's notice. There is no general "at-will" doctrine; termination cannot be for a prohibited reason (e.g. whistleblowing, maternity).
- **Gratuity (Payment of Gratuity Act, 1972)** — payable after 5 years of continuous service, calculated at 15 days' wages per completed year.
- **Maternity Benefit Act, 1961** — 26 weeks paid leave for the first two children; creche facility for establishments with 50+ employees.
- **Sexual Harassment (POSH Act, 2013)** — every workplace with 10+ employees must have an Internal Committee; complaints must be filed within 3 months of the incident.

**If you're terminated unfairly:** first check your appointment letter's termination clause, then send a written representation to HR, then approach the labour commissioner or consult an employment lawyer.`,
  },
  {
    keywords: /trademark|copyright|patent|intellectual property|ip\s|brand name|invention/i,
    answer: `**Intellectual Property in India**

- **Trademark (Trade Marks Act, 1999)** — protects brand names, logos, and slogans. Registration lasts 10 years and is renewable indefinitely. File with the Trade Marks Registry; use a professional search first to check for conflicts.
- **Copyright (Copyright Act, 1957)** — protects original literary, musical, artistic works and software. Protection is automatic on creation, but registration creates strong prima facie evidence. Generally lasts the author's life + 60 years.
- **Patent (Patents Act, 1970)** — protects inventions that are novel, non-obvious, and industrially applicable. Lasts 20 years from the filing date; annual renewal fees apply. Software per se and business methods are NOT patentable in India.
- **Design (Designs Act, 2000)** — protects the visual shape/appearance of products for 10+5 years.

**Practical steps:** register early, keep dated records of creation, use \u2122/\u00ae appropriately, and monitor for infringement — the Register of Trade Marks and IP India portals allow public search.`,
  },
  {
    keywords: /data privacy|dpdp|personal data|gdpr|privacy policy|data protection/i,
    answer: `**Data Privacy (Digital Personal Data Protection Act, 2023)**

India's DPDP Act governs the processing of digital personal data. Key points:

- **Consent is king** — data can generally be processed only with free, specific, informed, and unambiguous consent, or for certain "legitimate uses" (e.g. medical emergencies, employment).
- **Your rights as a data principal:** right to access a summary of data held, correction/erasure, grievance redressal, and nomination of a representative in case of death or incapacity.
- **Duties of data fiduciaries:** notice at collection, security safeguards to prevent breaches, deletion when consent is withdrawn or data is no longer needed, and special care for children's data (no tracking or targeted ads directed at children).
- **Breach notification** — reportable breaches must be communicated to affected data principals.
- **Penalties** — up to \u20b9250 crore for failure to take reasonable security safeguards.

Note: the DPDP Act's operative rules are being brought into force in phases, so practical compliance requirements are still evolving. Check the current status before relying on this.`,
  },
  {
    keywords: /tenant|rent|landlord|eviction|lease/i,
    answer: `**Tenant and Landlord Basics (India)**

Most states have their own Rent Control Act or follow the Model Tenancy Act, 2021 framework. Key points:

- **Written rental agreement** is strongly recommended; stamp duty and registration requirements vary by state and lease duration.
- **Security deposit** — the Model Tenancy Act caps it at 2 months' rent for residential premises; state rules vary.
- **Eviction** — a landlord cannot evict you without a court order (except through the state-specific summary procedure); self-help eviction like cutting water/electricity is illegal.
- **Rent increase** — can only happen as per the agreement's terms; arbitrary hikes during a fixed term are challengeable.
- **Repairs** — basic habitability (water, electricity, structural safety) is generally the landlord's responsibility unless agreed otherwise.

For disputes, start with the Rent Authority in your city where available, or approach civil court with your agreement documents.`,
  },
  {
    keywords: /fir|police|arrest|bail|criminal/i,
    answer: `**Criminal Procedure Basics (India)**

- **FIR** — under Section 173 BNSS (formerly Section 154 CrPC), police must register an FIR for a cognizable offence; you can get a copy free of charge. If police refuse, you can send it by post to the Superintendent of Police or file a private complaint before a Magistrate.
- **Zero FIR** — can be filed at any police station regardless of where the offence occurred; it must be transferred to the jurisdictional station.
- **Arrest rights (Article 22)** — you must be told the grounds of arrest, produced before a Magistrate within 24 hours, and have the right to consult a lawyer. Section 41A BNSS notices (former 41A CrPC) are mandatory for offences punishable under 7 years.
- **Bail** — bailable offences give a right to bail; for non-bailable offences, bail is discretionary. "Bail is the rule, jail the exception" for ordinary cases per Supreme Court guidance.
- **Women and children** — can have statements recorded at their residence and, generally, women cannot be arrested after sunset and before sunrise except in exceptional circumstances with a Magistrate's approval.`,
  },
  {
    keywords: /gst|tax|income tax|pan|registration/i,
    answer: `**Business Tax & Registration Basics (India)**

- **GST (Goods and Services Tax Act, 2017)** — registration is mandatory once aggregate turnover exceeds \u20b940 lakh for goods (\u20b920 lakh for services, lower limits in some special category states). Filing returns on time matters — late filing attracts per-day late fees and blocks your customers' input credit.
- **Income Tax** — companies are taxed at fixed rates; individuals under slab rates. Advance tax applies in quarterly instalments if tax liability exceeds \u20b910,000 in a year.
- **Entity choice** — sole proprietorship (simplest, unlimited liability), partnership/LLP (moderate), private limited company (strongest compliance burden, limited liability, easier fundraising).
- **Other registrations** — Shops & Establishments licence (state-specific, usually within 30 days of starting business), Professional Tax (state-specific), EPF/ESI once employee thresholds are crossed (20 and 10 employees respectively).

Illustrative guidance only — tax rates and thresholds change with Finance Acts and budget notifications, so verify current figures on the official CBIC/Income Tax portals.`,
  },
  {
    keywords: /startup|incorporat|company registration| LLP|private limited/i,
    answer: `**Starting a Business in India — Structure & Registration**

**Choosing a structure:**
- **Sole Proprietorship** — easiest to start, but you are personally liable for all business debts.
- **Partnership Firm** — 2+ partners; written partnership deed strongly recommended; unlimited liability.
- **LLP** — limited liability with flexibility; popular for professional services; requires 2 designated partners.
- **Private Limited Company** — separate legal entity, easiest for raising investment, but heavier compliance (annual ROC filings, audits).

**Typical steps for a Private Limited Company (via MCA SPICe+ portal):**
1. Obtain DSC (Digital Signature Certificate) for directors
2. Reserve company name (RUN service)
3. File SPICe+ (incorporation + PAN/TAN + EPFO/ESIC/professional tax registrations bundled)
4. Receive Certificate of Incorporation
5. Open a bank account and deposit share capital

**Post-incorporation must-dos:** first board meeting within 30 days, statutory auditor within 90 days, and commencement of business declaration (Form INC-20A).`,
  },
];

const SUGGESTED_QUESTIONS = [
  'What are my fundamental rights under the Indian Constitution?',
  'How do I file a consumer complaint?',
  'What makes a contract legally valid?',
  'What are my rights if I am terminated without notice?',
  'How do I register a trademark in India?',
  'What does the DPDP Act 2023 mean for my personal data?',
];

function demoAnswer(question: string): string {
  const entry = KNOWLEDGE.find((k) => k.keywords.test(question));
  if (entry) return `${DEMO_LABEL}\n\n${entry.answer}`;
  return `${DEMO_LABEL}

I don't have a specific demo answer prepared for that question. In demo mode I can share general legal information on these topics:

- **Indian Constitution** — fundamental rights, writs, and how to enforce them
- **Consumer rights** — filing complaints, consumer commissions, e-commerce disputes
- **Contract basics** — what makes an agreement enforceable, breach and remedies
- **Employment law** — salary, termination, gratuity, maternity leave, POSH
- **Intellectual property** — trademarks, copyright, patents, designs
- **Data privacy** — the Digital Personal Data Protection Act, 2023
- Also: tenancy basics, criminal procedure (FIR, arrest, bail), business tax and startup registration

Try one of the suggested questions, or rephrase your question around one of these topics. This demo assistant provides general legal information only — it is not a substitute for advice from a qualified advocate.`;
}

export async function askAssistant(
  question: string,
  _history: { role: 'user' | 'assistant'; content: string }[]
): Promise<AssistantReply> {
  const apiUrl = import.meta.env.VITE_AI_API_URL as string | undefined;
  if (apiUrl) {
    try {
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, history: _history.slice(-10) }),
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data?.content === 'string' && data.content.length > 0) {
          return { content: data.content, source: 'live-api' };
        }
      }
    } catch {
      // fall through to demo
    }
  }
  await new Promise((r) => setTimeout(r, 700 + Math.random() * 700));
  return { content: demoAnswer(question), source: 'demo' };
}

export function getDemoStatus(): { mode: 'demo' | 'live'; label: string } {
  const apiUrl = import.meta.env.VITE_AI_API_URL as string | undefined;
  return apiUrl
    ? { mode: 'live', label: 'Live AI connected' }
    : { mode: 'demo', label: 'Demo mode \u2014 no AI API configured' };
}

export const suggestedQuestions = SUGGESTED_QUESTIONS;
