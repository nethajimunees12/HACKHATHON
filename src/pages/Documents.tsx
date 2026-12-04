import { useRef, useState } from 'react';
import {
  Upload, FileText, Lock, FileWarning, CheckCircle2, Loader2, Trash2,
  FileSearch, ShieldAlert, ListTodo, HelpCircle, Download, Printer, Eye,
} from 'lucide-react';
import { useStore } from '@/lib/store';
import { analyzeText } from '@/lib/analyzer';
import { Card, Button, Badge, SectionHeading, EmptyState, Modal, Field, inputClass, DemoBadge } from '@/components/ui';
import { DonutChart } from '@/components/charts';
import { formatBytes, timeAgo, formatDate } from '@/lib/types';
import type { AnalysisRow, DocumentRow } from '@/lib/types';

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
const ACCEPTED = ['application/pdf', 'text/plain'];

async function extractPdfText(file: File): Promise<string> {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
  const buffer = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buffer }).promise;
  let text = '';
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((item) => ('str' in item ? item.str : '')).join(' ') + '\n\n';
  }
  return text.trim();
}

export default function Documents() {
  const store = useStore();
  const fileInput = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [processing, setProcessing] = useState<string | null>(null);
  const [selectedDoc, setSelectedDoc] = useState<{ doc: DocumentRow; analysis: AnalysisRow | null } | null>(null);
  const [demoModal, setDemoModal] = useState(false);

  const handleFile = async (file: File) => {
    setUploadError(null);
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!ACCEPTED.includes(file.type) && !['pdf', 'txt'].includes(ext)) {
      setUploadError('Unsupported file type. Please upload a PDF or TXT file.');
      return;
    }
    if (file.size > MAX_SIZE) {
      setUploadError(`File is too large (${formatBytes(file.size)}). Maximum size is 10 MB.`);
      return;
    }
    if (file.size === 0) {
      setUploadError('The file appears to be empty.');
      return;
    }
    setProcessing(`Extracting text from ${file.name}…`);
    try {
      let content = '';
      if (ext === 'pdf' || file.type === 'application/pdf') {
        content = await extractPdfText(file);
      } else {
        content = await file.text();
      }
      if (!content || content.replace(/\s/g, '').length < 40) {
        setUploadError('Could not extract readable text. If this is a scanned/image PDF, its text cannot be read — try a text-based PDF or a TXT file.');
        return;
      }
      setProcessing('Storing document…');
      const doc = await store.addDocument({
        name: file.name,
        file_type: ext === 'pdf' || file.type === 'application/pdf' ? 'pdf' : 'txt',
        size_bytes: file.size,
        content,
      });
      await runAnalysis(doc);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed. Please try again.');
    } finally {
      setProcessing(null);
    }
  };

  const runAnalysis = async (doc: DocumentRow) => {
    setProcessing(`Analysing ${doc.name}…`);
    try {
      await new Promise((r) => setTimeout(r, 900));
      const result = analyzeText(doc.content ?? '');
      await store.addAnalysis(doc.id, {
        summary: result.summary,
        riskScore: result.riskScore,
        riskLevel: result.riskLevel,
        clauses: result.clauses,
        risks: result.risks,
        obligations: result.obligations,
        missingInfo: result.missingInfo,
      });
    } finally {
      setProcessing(null);
    }
  };

  const downloadExtracted = (doc: DocumentRow) => {
    const blob = new Blob([doc.content ?? ''], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.name.replace(/\.[^.]+$/, '')}-extracted.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const levelTone = (lvl: string) => (lvl === 'high' ? 'danger' : lvl === 'medium' ? 'warning' : 'success');

  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Document Intelligence</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            Upload a PDF or TXT document to get a summary, clause identification, obligations, potential risks and missing information.
          </p>
        </div>
        <DemoBadge label="Illustrative analysis — not verified legal compliance" />
      </div>

      {/* Upload zone */}
      <Card
        className={`relative border-2 border-dashed p-10 text-center transition-all duration-200 ${dragOver ? 'border-brand-400 bg-brand-500/[0.07]' : 'border-white/12'}`}
      >
        <input
          ref={fileInput}
          type="file"
          accept=".pdf,.txt,application/pdf,text/plain"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = '';
          }}
          aria-label="Upload a PDF or TXT document"
        />
        {processing ? (
          <div className="flex flex-col items-center gap-4 py-4">
            <Loader2 className="animate-spin text-brand-400" size={36} aria-hidden />
            <p className="text-sm font-medium text-slate-300">{processing}</p>
            <p className="text-xs text-slate-500">This usually takes a few seconds. Please keep this page open.</p>
          </div>
        ) : (
          <>
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const f = e.dataTransfer.files?.[0];
                if (f) handleFile(f);
              }}
              className="pointer-events-none flex flex-col items-center gap-4"
              aria-hidden
            >
              <span className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500/25 to-violetx-600/25 text-brand-300 transition-transform ${dragOver ? 'scale-110' : ''}`}>
                <Upload size={26} />
              </span>
              <div>
                <p className="text-base font-bold text-white">Drag &amp; drop your document here</p>
                <p className="mt-1 text-sm text-slate-400">or use the button below · PDF or TXT · up to 10 MB</p>
              </div>
            </div>
            <Button className="mt-6" onClick={() => fileInput.current?.click()}>
              <Upload size={16} /> Choose a file
            </Button>
            <p className="mx-auto mt-5 max-w-md text-xs leading-relaxed text-slate-500">
              Documents are stored in the demo workspace database. Never upload confidential client files. Delete documents anytime.
            </p>
          </>
        )}
      </Card>

      {uploadError && (
        <div className="flex items-start gap-3 rounded-xl border border-rosex-500/25 bg-rosex-500/[0.08] px-4 py-3.5 text-sm text-rosex-400" role="alert">
          <FileWarning size={17} className="mt-0.5 shrink-0" aria-hidden />
          {uploadError}
        </div>
      )}

      {/* History */}
      <div>
        <SectionHeading title="Analysis history" subtitle="Documents you have uploaded and their latest analysis." />
        {store.documents.length === 0 ? (
          <EmptyState
            icon={<FileText size={22} />}
            title="No documents yet"
            description="Upload your first PDF or TXT file above to see summaries, clauses and risk analysis."
          />
        ) : (
          <ul className="space-y-3">
            {store.documents.map((doc) => {
              const analysis = store.analyses.find((a) => a.document_id === doc.id);
              return (
                <Card key={doc.id} className="p-0">
                  <div className="flex flex-wrap items-center gap-4 p-5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300" aria-hidden>
                      <FileText size={20} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-white">{doc.name}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {doc.file_type.toUpperCase()} · {formatBytes(doc.size_bytes)} · uploaded {timeAgo(doc.created_at)}
                      </p>
                    </div>
                    {analysis && (
                      <Badge tone={levelTone(analysis.risk_level)}>
                        {analysis.risk_level} risk · {analysis.risk_score}/100
                      </Badge>
                    )}
                    <div className="flex items-center gap-2">
                      {analysis && (
                        <Button variant="secondary" onClick={() => setSelectedDoc({ doc, analysis })}>
                          <Eye size={15} /> <span className="hidden sm:inline">View analysis</span>
                        </Button>
                      )}
                      <button
                        onClick={async () => {
                          await store.deleteDocument(doc.id);
                        }}
                        className="focus-ring rounded-lg p-2 text-slate-500 transition-colors hover:bg-rosex-500/10 hover:text-rosex-400"
                        aria-label={`Delete ${doc.name}`}
                        title="Delete document"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </ul>
        )}
      </div>

      {/* Analysis detail modal */}
      <Modal open={!!selectedDoc} onClose={() => setSelectedDoc(null)} title={selectedDoc?.doc.name ?? ''} wide>
        {selectedDoc?.analysis && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-4 print-light">
              <DonutChart
                value={selectedDoc.analysis.risk_score}
                label="Overall risk score"
                tone={selectedDoc.analysis.risk_level === 'high' ? 'danger' : selectedDoc.analysis.risk_level === 'medium' ? 'warning' : 'success'}
                size={100}
              />
              <div className="min-w-0 flex-1">
                <Badge tone={levelTone(selectedDoc.analysis.risk_level)} className="mb-2">
                  {selectedDoc.analysis.risk_level.toUpperCase()} RISK
                </Badge>
                <p className="text-xs text-slate-500">Analysed {formatDate(selectedDoc.analysis.created_at.slice(0, 10))} · Rule-based demo analysis</p>
              </div>
              <div className="flex gap-2 no-print">
                <Button variant="secondary" onClick={() => downloadExtracted(selectedDoc.doc)}>
                  <Download size={15} /> Text
                </Button>
                <Button variant="secondary" onClick={() => window.print()}>
                  <Printer size={15} /> Print
                </Button>
              </div>
            </div>

            <section className="print-light">
              <h4 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-400">
                <FileSearch size={15} aria-hidden /> Summary
              </h4>
              <p className="text-sm leading-relaxed text-slate-300">{selectedDoc.analysis.summary}</p>
            </section>

            <section className="print-light">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-400">
                <FileText size={15} aria-hidden /> Clauses identified ({selectedDoc.analysis.clauses.length})
              </h4>
              {selectedDoc.analysis.clauses.length === 0 ? (
                <p className="text-sm text-slate-500">No standard clause types were detected.</p>
              ) : (
                <div className="space-y-2.5">
                  {selectedDoc.analysis.clauses.map((c) => (
                    <details key={c.title} className="group rounded-xl border border-white/[0.07] bg-white/[0.03] p-4">
                      <summary className="flex cursor-pointer items-center justify-between text-sm font-semibold text-white">
                        {c.title}
                        <span className="text-[11px] font-medium text-brand-300 group-open:hidden">Explain</span>
                        <span className="hidden text-[11px] font-medium text-slate-500 group-open:inline">Close</span>
                      </summary>
                      <p className="mt-3 text-xs italic leading-relaxed text-slate-400">"{c.text}…"</p>
                      <p className="mt-2.5 rounded-lg bg-brand-500/[0.08] p-3 text-xs leading-relaxed text-slate-300">
                        <strong className="text-brand-300">In simple terms:</strong> {c.explanation}
                      </p>
                    </details>
                  ))}
                </div>
              )}
            </section>

            <section className="print-light">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-400">
                <ShieldAlert size={15} aria-hidden /> Potential risks ({selectedDoc.analysis.risks.length})
              </h4>
              {selectedDoc.analysis.risks.length === 0 ? (
                <p className="text-sm text-emeraldx-400"><CheckCircle2 size={14} className="mr-1 inline" />No risk patterns detected — review manually to confirm.</p>
              ) : (
                <div className="space-y-2.5">
                  {selectedDoc.analysis.risks.map((r, i) => (
                    <div key={i} className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={levelTone(r.level)}>{r.level.toUpperCase()}</Badge>
                        <span className="text-sm font-semibold text-white">{r.title}</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-400"><strong className="text-slate-300">Impact:</strong> {r.impact}</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400"><strong className="text-slate-300">Recommended action:</strong> {r.action}</p>
                      {r.excerpt && <p className="mt-2 rounded-lg bg-white/[0.03] p-2.5 text-[11px] italic text-slate-500">"{r.excerpt}"</p>}
                    </div>
                  ))}
                </div>
              )}
            </section>

            <div className="grid gap-6 sm:grid-cols-2 print-light">
              <section>
                <h4 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-400">
                  <ListTodo size={15} aria-hidden /> Obligations ({selectedDoc.analysis.obligations.length})
                </h4>
                {selectedDoc.analysis.obligations.length === 0 ? (
                  <p className="text-xs text-slate-500">None detected.</p>
                ) : (
                  <ul className="space-y-2">
                    {selectedDoc.analysis.obligations.map((o) => (
                      <li key={o.title} className="rounded-xl bg-white/[0.03] p-3">
                        <p className="text-xs font-bold text-white">{o.title}</p>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{o.detail}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              <section>
                <h4 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-400">
                  <HelpCircle size={15} aria-hidden /> Missing information ({selectedDoc.analysis.missing_info.length})
                </h4>
                {selectedDoc.analysis.missing_info.length === 0 ? (
                  <p className="text-xs text-emeraldx-400"><CheckCircle2 size={13} className="mr-1 inline" />Nothing obviously missing.</p>
                ) : (
                  <ul className="space-y-2">
                    {selectedDoc.analysis.missing_info.map((m) => (
                      <li key={m.title} className="rounded-xl bg-amberx-500/[0.07] p-3">
                        <p className="text-xs font-bold text-amberx-400">{m.title}</p>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{m.detail}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <div className="rounded-xl border border-amberx-500/25 bg-amberx-500/[0.06] p-4">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-amberx-400/90">
                <Lock size={13} className="mt-0.5 shrink-0" aria-hidden />
                This analysis is generated by a rule-based demo engine from extracted text. It is illustrative only, does not verify legal compliance, and is not legal advice. Have a qualified professional review any document before you act on it.
              </p>
            </div>
          </div>
        )}
      </Modal>

      <Card className="p-5 no-print">
        <p className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-500">
          <Lock size={14} className="mt-0.5 shrink-0 text-slate-400" aria-hidden />
          Privacy: text extraction happens locally in your browser. Only the extracted text is stored in the demo workspace — never the original file. Scanned (image-only) PDFs are not supported because their text cannot be extracted.
        </p>
      </Card>
    </div>
  );
}
