import { useState } from 'react';
import {
  User, Bell, Palette, Database, Trash2, Save, CheckCircle2, AlertTriangle,
  Download, ShieldCheck, Sun, Moon, FileText, MessageSquare, BarChart3,
} from 'lucide-react';
import { Card, Button, SectionHeading, Badge, Field, inputClass, Spinner, Modal, DemoBadge } from '@/components/ui';
import { usePreferences } from '@/lib/preferences';
import { useStore } from '@/lib/store';

export default function Settings() {
  const store = useStore();
  const { prefs, save, reset, loaded } = usePreferences();
  const [draft, setDraft] = useState(prefs);
  const [savedFlash, setSavedFlash] = useState(false);
  const [wipeConfirm, setWipeConfirm] = useState(false);
  const [wiping, setWiping] = useState(false);

  if (!loaded || store.loading) return <Spinner label="Loading settings…" />;

  const update = (patch: Partial<typeof draft>) => setDraft({ ...draft, ...patch });

  const persist = async () => {
    await save(draft);
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2500);
  };

  const exportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      documents: store.documents,
      analyses: store.analyses,
      complianceTasks: store.tasks,
      chatMessages: store.messages,
      activityLog: store.activities,
      preferences: draft,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `legalmind-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const wipeData = async () => {
    setWiping(true);
    try {
      await store.wipeAllData();
      setWipeConfirm(false);
    } finally {
      setWiping(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Profile &amp; Settings</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Preferences for this demo workspace. There is no account sign-in — data is stored for this shared demo workspace.
        </p>
      </div>

      {/* Profile */}
      <Card className="p-6">
        <SectionHeading title="Profile" subtitle="How your name appears across the workspace." />
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violetx-600 text-lg font-bold text-white shadow-glow" aria-hidden>
            {(draft.displayName || 'LM').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}
          </span>
          <div className="flex-1">
            <Field label="Display name">
              <input
                className={inputClass}
                value={draft.displayName}
                onChange={(e) => update({ displayName: e.target.value })}
                maxLength={60}
                placeholder="Your name"
              />
            </Field>
          </div>
        </div>
        <div className="mt-4">
          <Field label="Email (optional)" hint="Stored only as a label in this demo — no emails are sent and no account is created.">
            <input
              type="email"
              className={inputClass}
              value={draft.email}
              onChange={(e) => update({ email: e.target.value })}
              placeholder="you@example.com"
              maxLength={120}
            />
          </Field>
        </div>
      </Card>

      {/* Appearance */}
      <Card className="p-6">
        <SectionHeading title="Theme preference" subtitle="The platform is designed dark-first; light mode applies a softer panel treatment." />
        <div className="grid gap-3 sm:grid-cols-2">
          {([
            { key: 'dark' as const, label: 'Midnight (dark)', icon: Moon, desc: 'Deep navy glass theme' },
            { key: 'light' as const, label: 'Daylight (light)', icon: Sun, desc: 'Softer panels for bright rooms' },
          ]).map((opt) => (
            <button
              key={opt.key}
              onClick={() => update({ theme: opt.key })}
              aria-pressed={draft.theme === opt.key}
              className={`focus-ring flex items-start gap-3 rounded-xl border p-4 text-left transition-all ${
                draft.theme === opt.key ? 'border-brand-500/50 bg-brand-500/10' : 'border-white/10 bg-white/[0.03] hover:border-white/20'
              }`}
            >
              <opt.icon size={18} className={draft.theme === opt.key ? 'text-brand-300' : 'text-slate-400'} aria-hidden />
              <span>
                <span className="block text-sm font-bold text-white">{opt.label}</span>
                <span className="mt-0.5 block text-xs text-slate-500">{opt.desc}</span>
              </span>
              {draft.theme === opt.key && <CheckCircle2 size={16} className="ml-auto text-brand-300" aria-hidden />}
            </button>
          ))}
        </div>
        <div className="mt-5 rounded-xl border border-brand-500/25 bg-brand-500/[0.07] p-4">
          <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-300">
            <Palette size={14} className="mt-0.5 shrink-0 text-brand-300" aria-hidden />
            The Midnight theme is the fully-polished experience. Daylight mode adjusts panel brightness for readability and is saved with your other preferences.
          </p>
        </div>
      </Card>

      {/* Notifications */}
      <Card className="p-6">
        <SectionHeading title="Notifications" subtitle="In-app notification preferences shown in the header bell." />
        <div className="space-y-3">
          {([
            { key: 'notifyAnalysis' as const, label: 'Document analysis complete', desc: 'Show a notification when a document finishes analysing' },
            { key: 'notifyCompliance' as const, label: 'Compliance deadline reminders', desc: 'Flag pending and overdue tasks in the notification panel' },
            { key: 'notifyWeekly' as const, label: 'Weekly summary prompt', desc: 'Remind me to generate a weekly report' },
          ]).map((n) => (
            <label key={n.key} className="flex cursor-pointer items-start gap-3.5 rounded-xl bg-white/[0.03] p-4 transition-colors hover:bg-white/[0.05]">
              <input
                type="checkbox"
                checked={draft[n.key]}
                onChange={(e) => update({ [n.key]: e.target.checked })}
                className="focus-ring mt-0.5 h-4 w-4 rounded border-white/20 bg-white/10 accent-brand-500"
              />
              <span>
                <span className="block text-sm font-semibold text-white">{n.label}</span>
                <span className="mt-0.5 block text-xs text-slate-500">{n.desc}</span>
              </span>
            </label>
          ))}
        </div>
        <p className="mt-4 flex items-start gap-2 text-[11px] text-slate-500">
          <Bell size={12} className="mt-0.5 shrink-0" aria-hidden />
          Demo platform — these preferences control in-app indicators only. No emails or push notifications are sent.
        </p>
      </Card>

      {/* Data management */}
      <Card className="p-6">
        <SectionHeading title="Data management" subtitle="Everything stored in this demo workspace, with full control over it." />
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: FileText, label: 'Documents', count: store.documents.length },
            { icon: BarChart3, label: 'Analyses', count: store.analyses.length },
            { icon: MessageSquare, label: 'Chat messages', count: store.messages.length },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-white/[0.03] p-4 text-center">
              <s.icon size={18} className="mx-auto text-brand-300" aria-hidden />
              <p className="mt-2 text-2xl font-bold text-white">{s.count}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button variant="secondary" onClick={exportData}>
            <Download size={15} /> Export my data (JSON)
          </Button>
          <Button variant="danger" onClick={() => setWipeConfirm(true)}>
            <Trash2 size={15} /> Delete all workspace data
          </Button>
        </div>

        <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl bg-white/[0.03] p-4">
          <input
            type="checkbox"
            checked={draft.autoDeleteDocs}
            onChange={(e) => update({ autoDeleteDocs: e.target.checked })}
            className="focus-ring mt-0.5 h-4 w-4 rounded border-white/20 bg-white/10 accent-brand-500"
          />
          <span>
            <span className="block text-sm font-semibold text-white">Remind me to delete old documents</span>
            <span className="mt-0.5 block text-xs text-slate-500">Surface a privacy reminder on the dashboard after 30 days.</span>
          </span>
        </label>

        <div className="mt-5 rounded-xl border border-amberx-500/25 bg-amberx-500/[0.06] p-4">
          <p className="flex items-start gap-2 text-xs leading-relaxed text-amberx-400/90">
            <AlertTriangle size={14} className="mt-0.5 shrink-0" aria-hidden />
            Privacy note: never upload confidential client documents to this demo workspace. Exported data is not encrypted — treat it with the same care as the originals.
          </p>
        </div>
      </Card>

      {/* Account note */}
      <Card className="p-6">
        <SectionHeading title="Account" />
        <div className="flex items-start gap-3.5">
          <ShieldCheck size={20} className="mt-0.5 shrink-0 text-emeraldx-400" aria-hidden />
          <div>
            <p className="text-sm font-semibold text-white">No account required</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-400">
              This demo does not include sign-in. Your preferences and workspace data are stored against this shared demo workspace, not a personal account.
            </p>
            <DemoBadge label="Demo workspace — shared data" className="mt-3" />
          </div>
        </div>
      </Card>

      {/* Sticky save */}
      <div className="sticky bottom-4 z-10">
        <Card strong className="flex items-center justify-between gap-4 p-4">
          <p className="text-xs text-slate-400">
            {savedFlash ? (
              <span className="flex items-center gap-1.5 font-semibold text-emeraldx-400"><CheckCircle2 size={14} aria-hidden /> Preferences saved</span>
            ) : (
              'Changes are saved when you press Save.'
            )}
          </p>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={async () => { await reset(); setDraft(prefs); }}>Reset</Button>
            <Button onClick={persist}><Save size={15} /> Save preferences</Button>
          </div>
        </Card>
      </div>

      <Modal open={wipeConfirm} onClose={() => setWipeConfirm(false)} title="Delete all workspace data?">
        <p className="text-sm leading-relaxed text-slate-300">
          This permanently deletes {store.documents.length} document(s), {store.analyses.length} analysis/anyses, {store.tasks.length} compliance task(s), {store.messages.length} chat message(s) and the activity log. This cannot be undone.
        </p>
        <p className="mt-3 text-xs text-slate-500">Consider exporting your data first.</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setWipeConfirm(false)}>Cancel</Button>
          <Button variant="danger" onClick={wipeData} disabled={wiping}>
            <Trash2 size={15} /> {wiping ? 'Deleting…' : 'Delete everything'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
