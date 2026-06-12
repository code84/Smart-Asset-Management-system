'use client';
import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { api } from '@/lib/clientApi';

const ACTIONS = ['', 'ASSET_CREATED', 'ASSET_UPDATED', 'ASSET_DELETED', 'BOOKING_CREATED', 'BOOKING_APPROVED', 'BOOKING_REJECTED', 'ASSET_ISSUED', 'ASSET_RETURNED', 'MAINTENANCE_LOGGED'];

export default function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [action, setAction] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  async function load() {
    const q = new URLSearchParams();
    if (action) q.set('action', action);
    q.set('page', String(page));
    const d = await api('/audit?' + q.toString());
    setLogs(d.logs || []);
    setPages(d.pages || 1);
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [action, page]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Audit log</h1>
          <p className="text-muted-foreground mt-1">Every system action is recorded.</p>
        </div>
        <Select value={action || 'all'} onValueChange={(v) => { setAction(v === 'all' ? '' : v); setPage(1); }}>
          <SelectTrigger className="w-56"><SelectValue placeholder="Filter action" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All actions</SelectItem>{ACTIONS.filter(Boolean).map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <Card className="bg-card/60">
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>When</TableHead><TableHead>Who</TableHead><TableHead>Action</TableHead><TableHead>Entity</TableHead><TableHead>Metadata</TableHead></TableRow></TableHeader>
            <TableBody>
              {logs.map((l) => (
                <TableRow key={l._id}>
                  <TableCell className="mono text-xs text-muted-foreground whitespace-nowrap">{new Date(l.createdAt).toLocaleString()}</TableCell>
                  <TableCell>{l.user?.name || <span className="text-muted-foreground">system</span>}</TableCell>
                  <TableCell><span className="px-2 py-0.5 text-[10px] rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 mono">{l.action}</span></TableCell>
                  <TableCell className="mono text-xs">{l.entity}<span className="text-muted-foreground">/{l.entityId?.slice(0, 8)}…</span></TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-xs truncate mono">{l.metadata ? JSON.stringify(l.metadata) : '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground mono">Page {page} of {pages}</span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</Button>
          <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      </div>
    </div>
  );
}
