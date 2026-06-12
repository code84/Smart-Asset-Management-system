import { Badge } from '@/components/ui/badge';

const MAP = {
  PENDING: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  APPROVED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  ISSUED: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40',
  RETURNED: 'bg-slate-500/15 text-slate-300 border-slate-500/40',
  REJECTED: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
  OVERDUE: 'bg-red-500/20 text-red-300 border-red-500/50',
  AVAILABLE: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  MAINTENANCE: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  RETIRED: 'bg-slate-500/15 text-slate-300 border-slate-500/40',
  EXCELLENT: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  GOOD: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  FAIR: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  POOR: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
};

export default function StatusBadge({ status }) {
  return <Badge variant="outline" className={`mono text-[10px] ${MAP[status] || ''}`}>{status}</Badge>;
}
