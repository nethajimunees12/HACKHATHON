import { useMemo, useState } from 'react';
import { Plus, CheckCircle2, Circle, Trash2, CalendarClock, Search, Filter } from 'lucide-react';
import { useStore } from '@/lib/store';
import { Card, Button, Badge, SectionHeading, DemoBadge, Modal, Field, inputClass, EmptyState, Spinner } from '@/components/ui';
import { ProgressRing } from '@/components/charts';
import { formatDate, isOverdue } from '@/lib/types';
import type { ComplianceTask } from '@/lib/types';

const CATEGORIES = ['Taxation', 'Labour & Employment', 'Data Privacy', 'Corporate', 'Intellectual Property', 'Consumer', 'General'];

function TaskRow({ task, onToggle, onDelete }: { task: ComplianceTask; onToggle: () => void; onDelete: () => void }) {
  const overdue = isOverdue(task.due_date, task.status);
  return (
    <div className={`flex items-start gap-3.5 rounded-xl border p-4 transition-colors ${overdue ? 'border-rosex-500/30 bg-rosex-500/[0.05]' : 'border-white/[0.06] bg-white/[0.03]'}`}>
      <button
        onClick={onToggle}
        className="focus-ring mt-0.5 rounded-full transition-colors"
        aria-label={task.status === 'completed' ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as complete`}
      >
        {task.status === 'completed' ? (
          <CheckCircle2 size={22} className="text-emeraldx-400" aria-hidden />
        ) : (
          <Circle size={22} className="text-slate-500 transition-colors hover:text-brand-400" aria-hidden />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-semibold ${task.status === 'completed' ? 'text-slate-500 line-through' : 'text-white'}`}>{task.title}</p>
        {task.description && <p className="mt-1 text-xs leading-relaxed text-slate-500">{task.description}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Badge tone="brand">{task.category}</Badge>
          {task.is_sample && <Badge tone="warning">Sample scenario</Badge>}
          {task.due_date && (
            <span className={`flex items-center gap-1 text-[11px] ${overdue ? 'font-semibold text-rosex-400' : 'text-slate-500'}`}>
              <CalendarClock size={11} aria-hidden />
              {overdue ? `Overdue — was due ${formatDate(task.due_date)}` : `Due ${formatDate(task.due_date)}`}
            </span>
          )}
        </div>
      </div>
      <button
        onClick={onDelete}
        className="focus-ring rounded-lg p-2 text-slate-600 transition-colors hover:bg-rosex-500/10 hover:text-rosex-400"
        aria-label={`Delete task "${task.title}"`}
        title="Delete task"
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}

export default function Compliance() {
  const store = useStore();
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [category, setCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ title: '', category: 'General', description: '', due_date: '' });
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    return store.tasks
      .filter((t) => (filter === 'all' ? true : t.status === filter))
      .filter((t) => (category === 'all' ? true : t.category === category))
      .filter((t) => (search ? t.title.toLowerCase().includes(search.toLowerCase()) : true));
  }, [store.tasks, filter, category, search]);

  const completed = store.tasks.filter((t) => t.status === 'completed').length;
  const pct = store.tasks.length ? Math.round((completed / store.tasks.length) * 100) : 0;

  const byCategory = useMemo(() => {
    const map = new Map<string, { total: number; done: number }>();
    for (const t of store.tasks) {
      const entry = map.get(t.category) ?? { total: 0, done: 0 };
      entry.total += 1;
      if (t.status === 'completed') entry.done += 1;
      map.set(t.category, entry);
    }
    return [...map.entries()].sort((a, b) => b[1].total - a[1].total);
  }, [store.tasks]);

  const submit = async () => {
    if (form.title.trim().length < 3) {
      setFormError('Task title must be at least 3 characters.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await store.addTask({
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim() || undefined,
        due_date: form.due_date || null,
      });
      setForm({ title: '', category: 'General', description: '', due_date: '' });
      setAddOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save the task. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (store.loading) return <Spinner label="Loading compliance data…" />;

  const pendingCount = store.tasks.filter((t) => t.status === 'pending').length;

  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Smart Compliance Engine</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            Track obligations with a live checklist, progress score and per-category breakdown.
          </p>
        </div>
        <DemoBadge label="Sample scenarios are illustrative" />
      </div>

      {/* Score */}
      <Card className="p-6">
        <div className="flex flex-col items-center gap-8 sm:flex-row">
          <ProgressRing completed={completed} total={store.tasks.length} />
          <div className="w-full flex-1 space-y-3">
            {byCategory.map(([cat, { total, done }]) => {
              const catPct = Math.round((done / total) * 100);
              return (
                <div key={cat}>
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-300">{cat}</span>
                    <span className="text-slate-500">{done}/{total}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emeraldx-500 transition-all duration-700"
                      style={{ width: `${catPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {store.tasks.length === 0 && <p className="text-sm text-slate-500">No tasks yet — add your first compliance task to get started.</p>}
          </div>
        </div>
      </Card>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-xl border border-white/10 bg-white/[0.04] p-1" role="tablist" aria-label="Filter tasks by status">
          {(['all', 'pending', 'completed'] as const).map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`focus-ring rounded-lg px-4 py-2 text-xs font-semibold capitalize transition-all ${filter === f ? 'bg-gradient-to-r from-brand-500 to-violetx-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              {f} {f === 'pending' && `(${pendingCount})`}
            </button>
          ))}
        </div>
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks…"
            className={`${inputClass} pl-10`}
            aria-label="Search compliance tasks"
          />
        </div>
        <div className="relative">
          <Filter size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${inputClass} appearance-none pl-10 pr-8`} aria-label="Filter by category">
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <Button onClick={() => setAddOpen(true)}><Plus size={16} /> Add task</Button>
      </div>

      {/* Task list */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 size={22} />}
          title={store.tasks.length === 0 ? 'No compliance tasks yet' : 'No tasks match your filters'}
          description={store.tasks.length === 0 ? 'Add your first task, or explore the built-in sample Indian compliance scenarios.' : 'Try changing the search text, category, or status filter.'}
          action={store.tasks.length === 0 ? <Button onClick={() => setAddOpen(true)}><Plus size={16} /> Add task</Button> : undefined}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((t) => (
            <TaskRow
              key={t.id}
              task={t}
              onToggle={() => store.toggleTask(t)}
              onDelete={() => store.deleteTask(t.id)}
            />
          ))}
        </div>
      )}

      {/* Recommendations */}
      <Card className="p-6">
        <SectionHeading title="Recommendations" subtitle="General good practice for managing compliance — informational only." />
        <ul className="grid gap-3 sm:grid-cols-2">
          {[
            'Maintain a single compliance calendar with all statutory deadlines.',
            'Set internal reminders at least 2 weeks before each due date.',
            'Keep renewal licences and acknowledgements in one accessible place.',
            'Review pending tasks weekly and assign clear owners.',
          ].map((tip) => (
            <li key={tip} className="flex items-start gap-2.5 rounded-xl bg-white/[0.03] p-4 text-sm text-slate-300">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-brand-300" aria-hidden />
              {tip}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-slate-500">
          Illustrative recommendations only. Verify statutory requirements with a qualified professional — requirements change and vary by state and industry.
        </p>
      </Card>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add compliance task">
        <div className="space-y-4">
          <Field label="Task title">
            <input
              className={inputClass}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Renew professional indemnity insurance"
              maxLength={120}
              autoFocus
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category">
              <select className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Due date" hint="Optional">
              <input type="date" className={inputClass} value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
            </Field>
          </div>
          <Field label="Notes" hint="Optional">
            <textarea
              className={`${inputClass} min-h-20 resize-y`}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Any details, reference numbers or links…"
              maxLength={500}
            />
          </Field>
          {formError && <p className="text-sm text-rosex-400" role="alert">{formError}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={submit} disabled={saving || form.title.trim().length < 3}>
              {saving ? 'Saving…' : 'Add task'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
