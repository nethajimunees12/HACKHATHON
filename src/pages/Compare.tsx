import { useMemo, useRef, useState } from 'react';
import { GitCompare, Upload, FileText, ArrowRight, CheckCircle2, XCircle, MinusCircle, Info } from 'lucide-react';
import { Card, Button, SectionHeading, Badge, Field, inputClass, DemoBadge, StatTile } from '@/components/ui';
import { useStore } from '@/lib/store';
import { formatBytes } from '@/lib/types';
import type { DocumentRow } from '@/lib/types';

type LineOp = { type: 'same' | 'add' | 'remove'; text: string };

function diffLines(aText: string, bText: string): LineOp[] {
  const a = aText.replace(/\r/g, '').split(/\n+/).map((s) => s.trim()).filter(Boolean);
  const b = bText.replace(/\r/g, '').split(/\n+/).map((s) => s.trim()).filter(Boolean);
  const ops: LineOp[] = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      ops.push({ type: 'same', text: a[i] });
      i++; j++;
    } else if (!b.slice(j + 1, j + 6).includes(a[i])) {
      ops.push({ type: 'remove', text: a[i] });
      i++;
    } else if (!a.slice(i + 1, i + 6).includes(b[j])) {
      ops.push({ type: 'add', text: b[j] });
      j++;
    } else {
      ops.push({ type: 'remove', text: a[i] });
      i++;
    }
  }
  while (i < a.length) { ops.push({ type: 'remove', text: a[i] }); i++; }
  while (j < b.length) { ops.push({ type: 'add', text: b[j] }); j++; }
  return ops;
}

export default function Compare() {
  const store = useStore();
  const textA = useRef<HTMLTextAreaElement>(null);
  const textB = useRef<HTMLTextAreaElement>(null);
  const [nameA, setNameA] = useState('');
  const [nameB, setNameB] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ a: string; b: string; nameA: string; nameB: string } | null>(null);

  const compare = () => {
    setError(null);
    const a = textA.current?.value ?? '';
    const b = textB.current?.value ?? '';
    if (a.trim().length < 20 || b.trim().length < 20) {
      setError('Both documents need at least 20 characters of text to compare meaningfully.');
      return;
    }
    setResult({ a, b, nameA: nameA.trim() || 'Document A', nameB: nameB.trim() || 'Document B' });
  };

  const ops = useMemo(() => (result ? diffLines(result.a, result.b) : []), [result]);
  const added = ops.filter((o) => o.type === 'add').length;
  const removed = ops.filter((o) => o.type === 'remove').length;
  const same = ops.filter((o) => o.type === 'same').length;
  const similarity = ops.length ? Math.round((same / ops.length) * 100) : 0;

  const loadFromLibrary = async (side: 'a' | 'b', doc: DocumentRow) => {
    if (side === 'a') {
      if (textA.current) textA.current.value = doc.content ?? '';
      setNameA(doc.name);
    } else {
      if (textB.current) textB.current.value = doc.content ?? '';
      setNameB(doc.name);
    }
  };

  const swap = () => {
    const a = textA.current?.value ?? '';
    const b = textB.current?.value ?? '';
    if (textA.current) textA.current.value = b;
    if (textB.current) textA.current ? (textB.current.value = a) : null;
    const n = nameA; setNameA(nameB); setNameB(n);
    if (textB.current) textB.current.value = a;
    setResult(null);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Document Comparison</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            Paste text or load a stored document for each side, then see the differences highlighted line by line.
          </p>
        </div>
        <DemoBadge label="Text-level comparison only" />
      </div>

      {store.documents.length > 0 && (
        <Card className="p-5">
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Upload size={13} aria-hidden /> Load from your library
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {(['a', 'b'] as const).map((side) => (
              <div key={side}>
                <p className="mb-1.5 text-xs font-medium text-slate-400">Load into {side.toUpperCase()}:</p>
                <select
                  className={inputClass}
                  value=""
                  aria-label={`Load stored document into side ${side.toUpperCase()}`}
                  onChange={(e) => {
                    const doc = store.documents.find((d) => d.id === e.target.value);
                    if (doc) loadFromLibrary(side, doc);
                  }}
                >
                  <option value="">Choose a stored document…</option>
                  {store.documents.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <Field label="Document A name" hint="Optional label">
            <input className={inputClass} value={nameA} onChange={(e) => setNameA(e.target.value)} placeholder="e.g. Original agreement" maxLength={80} />
          </Field>
          <Field label="Document A text">
            <textarea
              ref={textA}
              className={`${inputClass} min-h-56 resize-y font-mono text-xs leading-relaxed`}
              placeholder="Paste the first document's text here…"
              maxLength={100_000}
            />
          </Field>
        </Card>
        <Card className="p-5">
          <Field label="Document B name" hint="Optional label">
            <input className={inputClass} value={nameB} onChange={(e) => setNameB(e.target.value)} placeholder="e.g. Amended agreement" maxLength={80} />
          </Field>
          <Field label="Document B text">
            <textarea
              ref={textB}
              className={`${inputClass} min-h-56 resize-y font-mono text-xs leading-relaxed`}
              placeholder="Paste the second document's text here…"
              maxLength={100_000}
            />
          </Field>
        </Card>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rosex-500/25 bg-rosex-500/[0.08] px-4 py-3 text-sm text-rosex-400" role="alert">
          <Info size={16} aria-hidden /> {error}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Button onClick={compare}><GitCompare size={16} /> Compare documents</Button>
        <Button variant="secondary" onClick={() => { setResult(null); setNameA(''); setNameB(''); if (textA.current) textA.current.value = ''; if (textB.current) textB.current.value = ''; }}>
          Reset
        </Button>
      </div>

      {result && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatTile label="Similarity" value={`${similarity}%`} icon={<GitCompare size={20} aria-hidden />} tone={similarity > 80 ? 'success' : similarity > 40 ? 'warning' : 'danger'} />
            <StatTile label="Unchanged lines" value={same} icon={<CheckCircle2 size={20} aria-hidden />} tone="success" />
            <StatTile label="Added in B" value={added} icon={<XCircle size={20} aria-hidden />} tone="brand" />
            <StatTile label="Removed from A" value={removed} icon={<MinusCircle size={20} aria-hidden />} tone="warning" />
          </div>

          <Card className="p-6">
            <SectionHeading
              title="Differences"
              subtitle={`${result.nameA} vs ${result.nameB} — compared line by line, ignoring extra whitespace.`}
              action={
                <div className="flex flex-wrap gap-2 text-[11px]">
                  <Badge tone="success">green = added in {result.nameB}</Badge>
                  <Badge tone="danger">red = removed from {result.nameA}</Badge>
                </div>
              }
            />
            {ops.length === 0 ? (
              <p className="text-sm text-slate-400">The documents appear identical after normalising whitespace.</p>
            ) : (
              <div className="overflow-hidden rounded-xl border border-white/[0.06]">
                {ops.map((op, i) => (
                  <div
                    key={i}
                    className={`flex gap-3 px-4 py-2.5 text-xs leading-relaxed ${
                      op.type === 'add' ? 'bg-emeraldx-500/[0.09] text-emeraldx-400' : op.type === 'remove' ? 'bg-rosex-500/[0.09] text-rosex-400' : 'text-slate-400'
                    }`}
                  >
                    <span className="w-4 shrink-0 text-center" aria-hidden>
                      {op.type === 'add' ? '+' : op.type === 'remove' ? '−' : '='}
                    </span>
                    <span className="break-words">{op.text}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div className="rounded-xl border border-amberx-500/25 bg-amberx-500/[0.06] p-4">
            <p className="text-xs leading-relaxed text-amberx-400/90">
              This comparison is a text-level demo tool. It compares wording only — it cannot detect changes in legal meaning. Have a qualified professional review any material amendment.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
