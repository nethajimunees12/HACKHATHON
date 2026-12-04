import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, Copy, Check, Trash2, Bot, User, Sparkles, AlertTriangle, ThumbsUp } from 'lucide-react';
import { useStore } from '@/lib/store';
import { askAssistant, suggestedQuestions, getDemoStatus } from '@/lib/assistant';
import { Card, Button, Badge, DemoBadge, Modal, Spinner } from '@/components/ui';
import { timeAgo } from '@/lib/types';

function RichText({ text }: { text: string }) {
  const withoutLabel = text.replace(/^Demo mode response[^\n]*\n\n/, '');
  const blocks = withoutLabel.split(/\n\n+/);
  return (
    <div className="space-y-3">
      {blocks.map((block, i) => {
        const lines = block.split('\n');
        return (
          <div key={i} className="space-y-1.5">
            {lines.map((line, j) => {
              const trimmed = line.trim();
              if (!trimmed) return null;
              const html = trimmed
                .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
                .replace(/\*\*(.+?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>');
              const isHeading = /^\*\*.+\*\*$/.test(trimmed);
              const isBullet = /^[-•]\s/.test(trimmed) || /^\d+\.\s/.test(trimmed);
              if (isHeading) {
                return <p key={j} className="text-sm font-bold text-white pt-1" dangerouslySetInnerHTML={{ __html: html.replace(/^<strong/, '<strong class="text-white') }} />;
              }
              return (
                <p
                  key={j}
                  className={`text-sm leading-relaxed text-slate-300 ${isBullet ? 'pl-4' : ''}`}
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function MessageBubble({ role, content, timestamp }: { role: 'user' | 'assistant'; content: string; timestamp: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  const isUser = role === 'user';
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${isUser ? 'bg-white/[0.08] text-slate-300' : 'bg-gradient-to-br from-brand-500 to-violetx-600 text-white'}`}
        aria-hidden
      >
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </span>
      <div className={`max-w-[85%] rounded-2xl px-4 py-3.5 ${isUser ? 'bg-brand-500/20 border border-brand-500/25' : 'glass'} ${isUser ? 'rounded-tr-sm' : 'rounded-tl-sm'}`}>
        {!isUser && content.startsWith('Demo mode') && (
          <div className="mb-2.5"><DemoBadge label="Demo mode — not legal advice" /></div>
        )}
        {isUser ? (
          <p className="text-sm leading-relaxed text-slate-100">{content}</p>
        ) : (
          <RichText text={content} />
        )}
        <div className="mt-2.5 flex items-center justify-between gap-3">
          <span className="text-[10px] text-slate-500">{timeAgo(timestamp)}</span>
          {!isUser && (
            <button
              onClick={copy}
              className="focus-ring flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white"
              aria-label="Copy response to clipboard"
            >
              {copied ? <Check size={12} className="text-emeraldx-400" /> : <Copy size={12} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Assistant() {
  const store = useStore();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [clearConfirm, setClearConfirm] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const status = getDemoStatus();
  const suggested = suggestedQuestions;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [store.messages.length, sending]);

  const send = async (question?: string) => {
    const q = (question ?? input).trim();
    if (!q || sending) return;
    setInput('');
    setSendError(null);
    setSending(true);
    try {
      await store.addChatMessage({ role: 'user', content: q });
      const reply = await askAssistant(
        q,
        store.messages.slice(-10).map((m) => ({ role: m.role, content: m.content }))
      );
      await store.addChatMessage({ role: 'assistant', content: reply.content });
      await store.logActivity('assistant', 'Question asked to AI assistant', q.slice(0, 80));
    } catch (err) {
      setSendError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-10rem)] max-w-4xl flex-col animate-fade-up">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">AI Legal Assistant</h1>
          <p className="mt-1 text-sm text-slate-400">
            Ask about Indian Constitution, consumer rights, contracts, employment law, IP and data privacy.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {status.mode === 'demo' ? (
            <DemoBadge label="Demo mode — no AI API configured" />
          ) : (
            <Badge tone="success">{status.label}</Badge>
          )}
          <Button variant="danger" onClick={() => setClearConfirm(true)} disabled={store.messages.length === 0} title="Clear conversation">
            <Trash2 size={15} /> <span className="hidden sm:inline">Clear</span>
          </Button>
        </div>
      </div>

      <Card className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
        {/* Messages */}
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5" aria-live="polite">
          {store.messages.length === 0 && !sending && (
            <div className="flex h-full flex-col items-center justify-center gap-4 py-10 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violetx-600 text-white shadow-glow" aria-hidden>
                <Sparkles size={26} />
              </span>
              <div>
                <h2 className="text-lg font-bold text-white">Ask your first legal question</h2>
                <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-400">
                  The assistant shares general legal information for learning. It is not legal advice and never cites cases it cannot verify.
                </p>
              </div>
            </div>
          )}
          {store.messages.map((m) => (
            <MessageBubble key={m.id} role={m.role} content={m.content} timestamp={m.created_at} />
          ))}
          {sending && (
            <div className="flex gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violetx-600 text-white" aria-hidden>
                <Bot size={16} />
              </span>
              <div className="glass flex items-center gap-2 rounded-2xl rounded-tl-sm px-4 py-3.5">
                <span className="flex gap-1" aria-hidden>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="h-2 w-2 animate-pulse-soft rounded-full bg-brand-400" style={{ animationDelay: `${i * 0.2}s` }} />
                  ))}
                </span>
                <span className="text-xs text-slate-400">Thinking…</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Error */}
        {sendError && (
          <div className="mx-5 mb-3 flex items-center gap-2 rounded-xl border border-rosex-500/25 bg-rosex-500/[0.08] px-4 py-3 text-sm text-rosex-400">
            <AlertTriangle size={16} aria-hidden /> {sendError}
          </div>
        )}

        {/* Suggested questions */}
        {store.messages.length === 0 && (
          <div className="border-t border-white/[0.06] p-4">
            <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <ThumbsUp size={12} aria-hidden /> Suggested questions
            </p>
            <div className="flex flex-wrap gap-2">
              {suggested.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="focus-ring rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-left text-xs font-medium text-slate-300 transition-all hover:border-brand-500/40 hover:bg-brand-500/10 hover:text-white"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <form
          className="flex items-end gap-3 border-t border-white/[0.06] bg-white/[0.02] p-4"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <label htmlFor="chat-input" className="sr-only">Your legal question</label>
          <textarea
            id="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Type your legal question… (Enter to send, Shift+Enter for a new line)"
            rows={Math.min(3, Math.max(1, Math.ceil(input.length / 60)))}
            maxLength={2000}
            className="focus-ring max-h-32 min-h-[46px] flex-1 resize-none rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm text-white placeholder:text-slate-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="focus-ring flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-brand-500 to-violetx-600 text-white shadow-glow transition-all hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Send question"
          >
            {sending ? <Sparkles size={18} className="animate-pulse" /> : <Send size={18} />}
          </button>
        </form>
      </Card>

      <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-500">
        General legal information for education only — not legal advice. No invented citations. Consult a qualified advocate for your specific matter.
      </p>

      <Modal open={clearConfirm} onClose={() => setClearConfirm(false)} title="Clear conversation?">
        <p className="text-sm leading-relaxed text-slate-300">
          This permanently deletes all {store.messages.length} messages in this conversation. This cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setClearConfirm(false)}>Cancel</Button>
          <Button
            variant="danger"
            onClick={async () => {
              await store.clearChat();
              setClearConfirm(false);
            }}
          >
            <Trash2 size={15} /> Delete all messages
          </Button>
        </div>
      </Modal>
    </div>
  );
}
