import { HashRouter, Routes, Route, Link } from 'react-router-dom';
import { AppLayout } from '@/components/layouts';
import Landing from '@/pages/Landing';
import Dashboard from '@/pages/Dashboard';
import Assistant from '@/pages/Assistant';
import Documents from '@/pages/Documents';
import Compliance from '@/pages/Compliance';
import Risk from '@/pages/Risk';
import RiskRadar from '@/pages/RiskRadar';
import Compare from '@/pages/Compare';
import Knowledge from '@/pages/Knowledge';
import Reports from '@/pages/Reports';
import Settings from '@/pages/Settings';
import { Button } from '@/components/ui';
import { Home, Search } from 'lucide-react';

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-navy-950 px-4 text-center">
      <p className="font-mono text-7xl font-bold text-brand-500/30" aria-hidden>404</p>
      <h1 className="mt-4 font-display text-2xl font-semibold text-white">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-slate-400">
        The page you're looking for doesn't exist or may have moved.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/">
          <Button variant="secondary"><Home size={15} /> Back to home</Button>
        </Link>
        <Link to="/dashboard">
          <Button><Search size={15} /> Open dashboard</Button>
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/compliance" element={<Compliance />} />
          <Route path="/risk" element={<Risk />} />
          <Route path="/radar" element={<RiskRadar />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/knowledge" element={<Knowledge />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </HashRouter>
  );
}
