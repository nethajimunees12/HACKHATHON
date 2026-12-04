/*
# Create LEGALMIND AI schema (single-tenant, no sign-in)

1. Plain-English summary
This app stores legal documents, AI analysis results, compliance checklist
tasks, assistant chat history, an activity feed, and user preferences.
The app has NO sign-in screen, so all data is intentionally shared under the
single anonymous workspace user.

2. New Tables
- `documents`: uploaded files (name, file type, size, extracted text content).
- `document_analyses`: one analysis per run, linked to a document. Holds the
  summary, a 0-100 risk score, risk level, and JSON lists of clauses,
  risks, obligations and missing information.
- `compliance_tasks`: checklist items with category, status, due date,
  a flag for user-created items and a flag marking seeded sample scenarios.
- `chat_messages`: assistant conversation history (role = user | assistant).
- `activity_log`: feed of actions performed in the app.
- `settings`: simple key/value store for user preferences (theme, etc).

3. Security
- Row Level Security is ENABLED on every table.
- Because there is no authentication, policies allow `anon` and
  `authenticated` roles full CRUD on this intentionally shared demo data.
- Explicit GRANTs are added so the Data API can reach every table.

4. Seed data
- Sample Indian compliance checklist scenarios are inserted and marked
  `is_sample = true` so the UI can label them as illustrative.
*/

CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  file_type text NOT NULL DEFAULT 'txt',
  size_bytes integer NOT NULL DEFAULT 0,
  content text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS document_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  summary text NOT NULL DEFAULT '',
  risk_score integer NOT NULL DEFAULT 0,
  risk_level text NOT NULL DEFAULT 'low',
  clauses jsonb NOT NULL DEFAULT '[]',
  risks jsonb NOT NULL DEFAULT '[]',
  obligations jsonb NOT NULL DEFAULT '[]',
  missing_info jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS compliance_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL DEFAULT 'General',
  description text,
  status text NOT NULL DEFAULT 'pending',
  due_date date,
  is_custom boolean NOT NULL DEFAULT false,
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL,
  title text NOT NULL,
  detail text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON documents, document_analyses, compliance_tasks, chat_messages, activity_log, settings TO anon, authenticated;

DROP POLICY IF EXISTS "shared_read_documents" ON documents;
CREATE POLICY "shared_read_documents" ON documents FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "shared_insert_documents" ON documents;
CREATE POLICY "shared_insert_documents" ON documents FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "shared_update_documents" ON documents;
CREATE POLICY "shared_update_documents" ON documents FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "shared_delete_documents" ON documents;
CREATE POLICY "shared_delete_documents" ON documents FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "shared_read_analyses" ON document_analyses;
CREATE POLICY "shared_read_analyses" ON document_analyses FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "shared_insert_analyses" ON document_analyses;
CREATE POLICY "shared_insert_analyses" ON document_analyses FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "shared_update_analyses" ON document_analyses;
CREATE POLICY "shared_update_analyses" ON document_analyses FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "shared_delete_analyses" ON document_analyses;
CREATE POLICY "shared_delete_analyses" ON document_analyses FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "shared_read_tasks" ON compliance_tasks;
CREATE POLICY "shared_read_tasks" ON compliance_tasks FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "shared_insert_tasks" ON compliance_tasks;
CREATE POLICY "shared_insert_tasks" ON compliance_tasks FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "shared_update_tasks" ON compliance_tasks;
CREATE POLICY "shared_update_tasks" ON compliance_tasks FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "shared_delete_tasks" ON compliance_tasks;
CREATE POLICY "shared_delete_tasks" ON compliance_tasks FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "shared_read_chat" ON chat_messages;
CREATE POLICY "shared_read_chat" ON chat_messages FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "shared_insert_chat" ON chat_messages;
CREATE POLICY "shared_insert_chat" ON chat_messages FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "shared_update_chat" ON chat_messages;
CREATE POLICY "shared_update_chat" ON chat_messages FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "shared_delete_chat" ON chat_messages;
CREATE POLICY "shared_delete_chat" ON chat_messages FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "shared_read_activity" ON activity_log;
CREATE POLICY "shared_read_activity" ON activity_log FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "shared_insert_activity" ON activity_log;
CREATE POLICY "shared_insert_activity" ON activity_log FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "shared_update_activity" ON activity_log;
CREATE POLICY "shared_update_activity" ON activity_log FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "shared_delete_activity" ON activity_log;
CREATE POLICY "shared_delete_activity" ON activity_log FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "shared_read_settings" ON settings;
CREATE POLICY "shared_read_settings" ON settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "shared_insert_settings" ON settings;
CREATE POLICY "shared_insert_settings" ON settings FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "shared_update_settings" ON settings;
CREATE POLICY "shared_update_settings" ON settings FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "shared_delete_settings" ON settings;
CREATE POLICY "shared_delete_settings" ON settings FOR DELETE TO anon, authenticated USING (true);

INSERT INTO compliance_tasks (title, category, description, status, due_date, is_custom, is_sample)
SELECT * FROM (VALUES
  ('GST registration verification', 'Taxation', 'Verify that GST registration details and returns filing status are current. Illustrative sample scenario.', 'pending', CURRENT_DATE + 30, false, true),
  ('Shops & Establishments licence renewal', 'Labour & Employment', 'Renew the local Shops and Establishments registration before expiry. Illustrative sample scenario.', 'pending', CURRENT_DATE + 45, false, true),
  ('Employee Provident Fund (EPF) monthly filing', 'Labour & Employment', 'Confirm monthly EPF contributions and filing are complete. Illustrative sample scenario.', 'completed', CURRENT_DATE - 10, false, true),
  ('Privacy policy review under DPDP Act, 2023', 'Data Privacy', 'Review the consumer-facing privacy policy against Digital Personal Data Protection Act requirements. Illustrative sample scenario.', 'pending', CURRENT_DATE + 60, false, true),
  ('Annual ROC filing (Form AOC-4 & MGT-7)', 'Corporate', 'Prepare and file annual returns with the Registrar of Companies. Illustrative sample scenario.', 'pending', CURRENT_DATE + 90, false, true),
  ('Trademark renewal check', 'Intellectual Property', 'Check renewal window for registered trademarks (due every 10 years). Illustrative sample scenario.', 'completed', CURRENT_DATE - 20, false, true),
  ('Consumer grievance escalation log review', 'Consumer', 'Review the log of consumer grievances and response timelines. Illustrative sample scenario.', 'pending', CURRENT_DATE + 15, false, true)
) AS seed(title, category, description, status, due_date, is_custom, is_sample)
WHERE NOT EXISTS (SELECT 1 FROM compliance_tasks WHERE is_sample = true);
