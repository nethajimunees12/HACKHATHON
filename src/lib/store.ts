import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase, isSupabaseConfigured } from './supabase';
import type {
  ActivityItem,
  AnalysisRow,
  ChatMessage,
  ComplianceTask,
  DocumentRow,
  RiskLevel,
} from './types';

const LS_PREFIX = 'legalmind_';

/* ---------------- local demo storage (used when Supabase is not configured) ---------------- */

interface LocalShape {
  documents: DocumentRow[];
  document_analyses: AnalysisRow[];
  compliance_tasks: ComplianceTask[];
  chat_messages: ChatMessage[];
  activity_log: ActivityItem[];
}

const EMPTY: LocalShape = { documents: [], document_analyses: [], compliance_tasks: [], chat_messages: [], activity_log: [] };

function lsRead(): LocalShape {
  try {
    const raw = localStorage.getItem(`${LS_PREFIX}data`);
    if (!raw) {
      const seeded: LocalShape = {
        ...EMPTY,
        compliance_tasks: seedTasks(),
      };
      localStorage.setItem(`${LS_PREFIX}data`, JSON.stringify(seeded));
      return seeded;
    }
    return { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    return { ...EMPTY };
  }
}

function lsWrite(data: LocalShape) {
  try {
    localStorage.setItem(`${LS_PREFIX}data`, JSON.stringify(data));
  } catch {
    // storage full or unavailable — app continues in-memory for the session
  }
}

function uid(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function seedTasks(): ComplianceTask[] {
  const day = 24 * 60 * 60 * 1000;
  const iso = (offset: number) => new Date(Date.now() + offset * day).toISOString().slice(0, 10);
  const samples: [string, string, string, 'pending' | 'completed', number][] = [
    ['GST registration verification', 'Taxation', 'Verify that GST registration details and returns filing status are current. Illustrative sample scenario.', 'pending', 30],
    ['Shops & Establishments licence renewal', 'Labour & Employment', 'Renew the local Shops and Establishments registration before expiry. Illustrative sample scenario.', 'pending', 45],
    ['Employee Provident Fund (EPF) monthly filing', 'Labour & Employment', 'Confirm monthly EPF contributions and filing are complete. Illustrative sample scenario.', 'completed', -10],
    ['Privacy policy review under DPDP Act, 2023', 'Data Privacy', 'Review the consumer-facing privacy policy against Digital Personal Data Protection Act requirements. Illustrative sample scenario.', 'pending', 60],
    ['Annual ROC filing (Form AOC-4 & MGT-7)', 'Corporate', 'Prepare and file annual returns with the Registrar of Companies. Illustrative sample scenario.', 'pending', 90],
    ['Trademark renewal check', 'Intellectual Property', 'Check renewal window for registered trademarks (due every 10 years). Illustrative sample scenario.', 'completed', -20],
    ['Consumer grievance escalation log review', 'Consumer', 'Review the log of consumer grievances and response timelines. Illustrative sample scenario.', 'pending', 15],
  ];
  return samples.map(([title, category, description, status, offset]) => ({
    id: uid(),
    title,
    category,
    description,
    status,
    due_date: iso(offset),
    is_custom: false,
    is_sample: true,
    created_at: new Date().toISOString(),
  }));
}

/* ---------------- unified store ---------------- */

async function logActivity(type: string, title: string, detail?: string) {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('activity_log').insert({ type, title, detail: detail ?? null });
  }
}

export function useStore() {
  const [documents, setDocuments] = useState<DocumentRow[]>([]);
  const [analyses, setAnalyses] = useState<AnalysisRow[]>([]);
  const [tasks, setTasks] = useState<ComplianceTask[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const loaded = useRef(false);

  const refresh = useCallback(async () => {
    setError(null);
    if (isSupabaseConfigured && supabase) {
      const [docsRes, anRes, taskRes, msgRes, actRes] = await Promise.all([
        supabase.from('documents').select('*').order('created_at', { ascending: false }),
        supabase.from('document_analyses').select('*, documents(name)').order('created_at', { ascending: false }),
        supabase.from('compliance_tasks').select('*').order('created_at', { ascending: true }),
        supabase.from('chat_messages').select('*').order('created_at', { ascending: true }),
        supabase.from('activity_log').select('*').order('created_at', { ascending: false }).limit(12),
      ]);
      const firstError = docsRes.error || anRes.error || taskRes.error || msgRes.error || actRes.error;
      if (firstError) setError(firstError.message);
      setDocuments((docsRes.data as DocumentRow[]) ?? []);
      setAnalyses((anRes.data as AnalysisRow[]) ?? []);
      setTasks((taskRes.data as ComplianceTask[]) ?? []);
      setMessages((msgRes.data as ChatMessage[]) ?? []);
      setActivities((actRes.data as ActivityItem[]) ?? []);
    } else {
      const local = lsRead();
      setDocuments([...local.documents].sort((a, b) => b.created_at.localeCompare(a.created_at)));
      setAnalyses(
        [...local.document_analyses]
          .sort((a, b) => b.created_at.localeCompare(a.created_at))
          .map((a) => ({ ...a, documents: { name: local.documents.find((d) => d.id === a.document_id)?.name ?? 'Document' } }))
      );
      setTasks([...local.compliance_tasks].sort((a, b) => a.created_at.localeCompare(b.created_at)));
      setMessages([...local.chat_messages].sort((a, b) => a.created_at.localeCompare(b.created_at)));
      setActivities([...local.activity_log].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 12));
    }
  }, []);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    (async () => {
      await refresh();
      setLoading(false);
    })();
  }, [refresh]);

  /* ----- documents ----- */

  const addDocument = useCallback(
    async (doc: { name: string; file_type: string; size_bytes: number; content: string }) => {
      if (isSupabaseConfigured && supabase) {
        const { data, error: err } = await supabase.from('documents').insert(doc).select().single();
        if (err) throw err;
        await logActivity('upload', `Document uploaded: ${doc.name}`, `${doc.file_type.toUpperCase()} · ${doc.size_bytes} bytes`);
        await refresh();
        return data as DocumentRow;
      }
      const row: DocumentRow = { id: uid(), ...doc, created_at: new Date().toISOString() };
      const local = lsRead();
      local.documents.unshift(row);
      local.activity_log.unshift({ id: uid(), type: 'upload', title: `Document uploaded: ${doc.name}`, detail: `${doc.file_type.toUpperCase()} · ${doc.size_bytes} bytes`, created_at: new Date().toISOString() });
      lsWrite(local);
      await refresh();
      return row;
    },
    [refresh]
  );

  const deleteDocument = useCallback(
    async (id: string) => {
      if (isSupabaseConfigured && supabase) {
        await supabase.from('document_analyses').delete().eq('document_id', id);
        await supabase.from('documents').delete().eq('id', id);
        await refresh();
        return;
      }
      const local = lsRead();
      local.document_analyses = local.document_analyses.filter((a) => a.document_id !== id);
      local.documents = local.documents.filter((d) => d.id !== id);
      lsWrite(local);
      await refresh();
    },
    [refresh]
  );

  /* ----- analyses ----- */

  const addAnalysis = useCallback(
    async (
      documentId: string,
      result: {
        summary: string;
        riskScore: number;
        riskLevel: RiskLevel;
        clauses: unknown[];
        risks: unknown[];
        obligations: unknown[];
        missingInfo: unknown[];
      }
    ) => {
      const row = {
        document_id: documentId,
        summary: result.summary,
        risk_score: result.riskScore,
        risk_level: result.riskLevel,
        clauses: result.clauses,
        risks: result.risks,
        obligations: result.obligations,
        missing_info: result.missingInfo,
      };
      if (isSupabaseConfigured && supabase) {
        const { data, error: err } = await supabase.from('document_analyses').insert(row).select().single();
        if (err) throw err;
        await logActivity('analysis', 'Document analysis completed', `Risk level: ${result.riskLevel.toUpperCase()} (score ${result.riskScore})`);
        await refresh();
        return data as AnalysisRow;
      }
      const full: AnalysisRow = { id: uid(), ...row, created_at: new Date().toISOString() } as AnalysisRow;
      const local = lsRead();
      local.document_analyses.unshift(full);
      local.activity_log.unshift({ id: uid(), type: 'analysis', title: 'Document analysis completed', detail: `Risk level: ${result.riskLevel.toUpperCase()} (score ${result.riskScore})`, created_at: new Date().toISOString() });
      lsWrite(local);
      await refresh();
      return full;
    },
    [refresh]
  );

  /* ----- compliance tasks ----- */

  const addTask = useCallback(
    async (task: { title: string; category: string; description?: string; due_date?: string | null }) => {
      if (isSupabaseConfigured && supabase) {
        const { error: err } = await supabase.from('compliance_tasks').insert({ ...task, is_custom: true, is_sample: false });
        if (err) throw err;
        await logActivity('compliance', `Compliance task added: ${task.title}`, task.category);
        await refresh();
        return;
      }
      const local = lsRead();
      local.compliance_tasks.push({
        id: uid(),
        title: task.title,
        category: task.category,
        description: task.description ?? null,
        status: 'pending',
        due_date: task.due_date ?? null,
        is_custom: true,
        is_sample: false,
        created_at: new Date().toISOString(),
      });
      local.activity_log.unshift({ id: uid(), type: 'compliance', title: `Compliance task added: ${task.title}`, detail: task.category, created_at: new Date().toISOString() });
      lsWrite(local);
      await refresh();
    },
    [refresh]
  );

  const toggleTask = useCallback(
    async (task: ComplianceTask) => {
      const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
      if (isSupabaseConfigured && supabase) {
        await supabase.from('compliance_tasks').update({ status: nextStatus }).eq('id', task.id);
        if (nextStatus === 'completed') await logActivity('compliance', `Task completed: ${task.title}`, task.category);
        await refresh();
        return;
      }
      const local = lsRead();
      const t = local.compliance_tasks.find((x) => x.id === task.id);
      if (t) t.status = nextStatus;
      if (nextStatus === 'completed') {
        local.activity_log.unshift({ id: uid(), type: 'compliance', title: `Task completed: ${task.title}`, detail: task.category, created_at: new Date().toISOString() });
      }
      lsWrite(local);
      await refresh();
    },
    [refresh]
  );

  const deleteTask = useCallback(
    async (id: string) => {
      if (isSupabaseConfigured && supabase) {
        await supabase.from('compliance_tasks').delete().eq('id', id);
        await refresh();
        return;
      }
      const local = lsRead();
      local.compliance_tasks = local.compliance_tasks.filter((t) => t.id !== id);
      lsWrite(local);
      await refresh();
    },
    [refresh]
  );

  /* ----- chat ----- */

  const addChatMessage = useCallback(
    async (msg: { role: 'user' | 'assistant'; content: string }) => {
      if (isSupabaseConfigured && supabase) {
        const { data, error: err } = await supabase.from('chat_messages').insert(msg).select().single();
        if (err) throw err;
        setMessages((prev) => [...prev, data as ChatMessage]);
        return data as ChatMessage;
      }
      const row: ChatMessage = { id: uid(), ...msg, created_at: new Date().toISOString() };
      const local = lsRead();
      local.chat_messages.push(row);
      lsWrite(local);
      setMessages((prev) => [...prev, row]);
      return row;
    },
    []
  );

  const clearChat = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('chat_messages').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      setMessages([]);
      return;
    }
    const local = lsRead();
    local.chat_messages = [];
    lsWrite(local);
    setMessages([]);
  }, []);

  /* ----- data management ----- */

  const wipeAllData = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('document_analyses').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('documents').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('compliance_tasks').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('chat_messages').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('activity_log').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await refresh();
      return;
    }
    const local = lsRead();
    local.documents = [];
    local.document_analyses = [];
    local.compliance_tasks = [];
    local.chat_messages = [];
    local.activity_log = [];
    lsWrite(local);
    await refresh();
  }, [refresh]);

  return {
    documents,
    analyses,
    tasks,
    messages,
    activities,
    loading,
    error,
    refresh,
    addDocument,
    deleteDocument,
    addAnalysis,
    addTask,
    toggleTask,
    deleteTask,
    addChatMessage,
    clearChat,
    wipeAllData,
    logActivity,
  };
}

export type Store = ReturnType<typeof useStore>;
