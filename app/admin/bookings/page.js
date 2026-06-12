'use client';
import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import StatusBadge from '@/components/shared/StatusBadge';
import { SkeletonTable } from '@/components/shared/Skeletons';
import Spinner from '@/components/shared/Spinner';
import { api } from '@/lib/clientApi';
import { toast } from 'sonner';
import { Check, X, Truck, Undo2 } from 'lucide-react';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  async function load() {
    setLoading(true);
    const d = await api('/bookings');
    setBookings(d.bookings || []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function act(id, action) {
    setActing(true);
    try {
      await api(`/bookings/${id}/${action}`, { method: 'PUT', body: JSON.stringify({ adminNote: note }) });
      toast.success(`Booking ${action}d`);
      setSelected(null); setNote('');
      load();
    } catch (e) { toast.error(e.message); } finally { setActing(false); }
  }

  const filtered = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold">All bookings</h1>
          <p className="text-muted-foreground mt-1">{filtered.length} of {bookings.length}</p>
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>{['all', 'PENDING', 'APPROVED', 'ISSUED', 'RETURNED', 'REJECTED', 'OVERDUE'].map((s) => <SelectItem key={s} value={s}>{s === 'all' ? 'All status' : s}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <Card className="bg-card/60">
        <CardContent className="p-0">
          {loading ? (
            <SkeletonTable rows={8} cols={6} />
          ) : (
            <Table>
              <TableHeader>
                <TableRow><TableHead>User</TableHead><TableHead>Asset</TableHead><TableHead>Purpose</TableHead><TableHead>Qty</TableHead><TableHead>Dates</TableHead><TableHead>Status</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((b) => (
                  <TableRow key={b._id} className="cursor-pointer hover:bg-muted/20" onClick={() => setSelected(b)}>
                    <TableCell><div className="font-medium">{b.user?.name}</div><div className="text-[10px] text-muted-foreground mono">{b.user?.email}</div></TableCell>
                    <TableCell>{b.asset?.name}</TableCell>
                    <TableCell className="max-w-xs truncate text-muted-foreground">{b.purpose}</TableCell>
                    <TableCell className="mono">{b.quantity}</TableCell>
                    <TableCell className="mono text-xs text-muted-foreground">{new Date(b.startDate).toLocaleDateString()} → {new Date(b.endDate).toLocaleDateString()}</TableCell>
                    <TableCell><StatusBadge status={b.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Sheet open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader><SheetTitle>Booking details</SheetTitle></SheetHeader>
          {selected && (
            <div className="mt-5 space-y-4">
              <div>
                <div className="text-xs text-muted-foreground">User</div>
                <div className="font-medium">{selected.user?.name}</div>
                <div className="text-xs mono text-muted-foreground">{selected.user?.email}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Asset</div>
                <div className="font-medium">{selected.asset?.name}</div>
                <div className="text-xs text-muted-foreground">{selected.asset?.category} · Qty {selected.quantity}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Purpose</div>
                <div className="text-sm">{selected.purpose}</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><div className="text-xs text-muted-foreground">Start</div><div className="mono text-sm">{new Date(selected.startDate).toLocaleDateString()}</div></div>
                <div><div className="text-xs text-muted-foreground">End</div><div className="mono text-sm">{new Date(selected.endDate).toLocaleDateString()}</div></div>
              </div>
              <div><div className="text-xs text-muted-foreground">Status</div><StatusBadge status={selected.status} /></div>
              {selected.adminNote && <div><div className="text-xs text-muted-foreground">Admin note</div><div className="text-sm">{selected.adminNote}</div></div>}
              <div className="space-y-2">
                <label className="text-xs text-muted-foreground">Admin note (optional)</label>
                <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Reason or remark…" />
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2">
                {selected.status === 'PENDING' && (<>
                  <Button onClick={() => act(selected._id, 'approve')} disabled={acting} className="bg-emerald-600 hover:bg-emerald-500">
                    {acting ? <Spinner size="sm" className="mr-1" /> : <Check className="w-4 h-4 mr-1" />}Approve
                  </Button>
                  <Button onClick={() => act(selected._id, 'reject')} disabled={acting} variant="destructive">
                    {acting ? <Spinner size="sm" className="mr-1" /> : <X className="w-4 h-4 mr-1" />}Reject
                  </Button>
                </>)}
                {selected.status === 'APPROVED' && (
                  <Button onClick={() => act(selected._id, 'issue')} disabled={acting} className="col-span-2 bg-indigo-600 hover:bg-indigo-500">
                    {acting ? <Spinner size="sm" className="mr-2" /> : <Truck className="w-4 h-4 mr-1" />}Mark as issued
                  </Button>
                )}
                {(selected.status === 'ISSUED' || selected.status === 'OVERDUE') && (
                  <Button onClick={() => act(selected._id, 'return')} disabled={acting} className="col-span-2 bg-slate-600 hover:bg-slate-500">
                    {acting ? <Spinner size="sm" className="mr-2" /> : <Undo2 className="w-4 h-4 mr-1" />}Confirm return
                  </Button>
                )}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}