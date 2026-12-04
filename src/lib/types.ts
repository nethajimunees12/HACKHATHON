export type RiskLevel = 'low' | 'medium' | 'high';

export interface Clause {
  title: string;
  text: string;
  explanation: string;
}

export interface RiskItem {
  title: string;
  level: RiskLevel;
  impact: string;
  action: string;
  excerpt?: string;
}

export interface Obligation {
  title: string;
  detail: string;
}

export interface MissingItem {
  title: string;
  detail: string;
}

export interface DocumentRow {
  id: string;
  name: string;
  file_type: string;
  size_bytes: number;
  content: string | null;
  created_at: string;
}

export interface AnalysisRow {
  id: string;
  document_id: string;
  summary: string;
  risk_score: number;
  risk_level: string;
  clauses: Clause[];
  risks: RiskItem[];
  obligations: Obligation[];
  missing_info: MissingItem[];
  created_at: string;
  documents?: { name: string };
}

export interface ComplianceTask {
  id: string;
  title: string;
  category: string;
  description: string | null;
  status: 'pending' | 'completed';
  due_date: string | null;
  is_custom: boolean;
  is_sample: boolean;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface ActivityItem {
  id: string;
  type: string;
  title: string;
  detail: string | null;
  created_at: string;
}

export interface ReportInput {
  kind: 'document' | 'compliance' | 'risk';
  title: string;
  executiveSummary: string;
  findings: string[];
  recommendations: string[];
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

export function formatDate(iso: string | null): string {
  if (!iso) return 'No due date';
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function isOverdue(dueDate: string | null, status: string): boolean {
  if (!dueDate || status === 'completed') return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(dueDate + 'T00:00:00') < today;
}
