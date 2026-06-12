'use client';
import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import StatusBadge from '@/components/shared/StatusBadge';
import { api } from '@/lib/clientApi';
import { toast } from 'sonner';
import { Plus, Wrench } from 'lucide-react';

const DAMAGE = ['MINOR', 'MODERATE', 'MAJOR'];
const CONDITIONS = ['EXCELLENT', 'GOOD', 'FAIR', 'POOR'];
const STATUSES = ['AVAILABLE', 'MAINTENANCE', 'RETIRED'];

export default function MaintenancePage() {
  const [logs, setLogs] = useState([]);
  const [assets, setAssets] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ assetId: '', description: '', damageLevel: 'MINOR', newCondition: '', newStatus: '' });

  async function load() {
    const a = await api('/assets'); setAssets(a.assets || []);
    const l = await api('/maintenance'); setLogs(l.logs || []);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    try {
      await api('/maintenance', { method: 'POST', body: JSON.stringify(form) });
      toast.success('Logged');
      setOpen(false); setForm({ assetId: '', description: '', damageLevel: 'MINOR', newCondition: '', newStatus: '' });
      load();
    } catch (e) { toast.error(e.message); }
  }

  const poorAssets = assets.filter((a) => a.condition === 'POOR' || a.status === 'MAINTENANCE');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Maintenance</h1>
          <p className="text-muted-foreground mt-1">Track asset health and repairs.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="bg-indigo-600 hover:bg-indigo-500"><Plus className="w-4 h-4 mr-1" />Log incident</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Log maintenance / damage</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1"><Label>Asset</Label>
                <Select value={form.assetId} onValueChange={(v) => setForm({ ...form, assetId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select asset..." /></SelectTrigger>
                  <SelectContent>{assets.map((a) => <SelectItem key={a._id} value={a._id}>{a.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Description</Label><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What happened?" /></div>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1"><Label className="text-xs">Damage</Label>
                  <Select value={form.damageLevel} onValueChange={(v) => setForm({ ...form, damageLevel: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{DAMAGE.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select>
                </div>
                <div className="space-y-1"><Label className="text-xs">New condition</Label>
                  <Select value={form.newCondition} onValueChange={(v) => setForm({ ...form, newCondition: v })}><SelectTrigger><SelectValue placeholder="keep" /></SelectTrigger><SelectContent>{CONDITIONS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
                </div>
                <div className="space-y-1"><Label className="text-xs">New status</Label>
                  <Select value={form.newStatus} onValueChange={(v) => setForm({ ...form, newStatus: v })}><SelectTrigger><SelectValue placeholder="keep" /></SelectTrigger><SelectContent>{STATUSES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
                </div>
              </div>
            </div>
            <DialogFooter><Button onClick={save} className="bg-indigo-600 hover:bg-indigo-500">Save</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {poorAssets.length > 0 && (
        <Card className="bg-rose-500/5 border-rose-500/30">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 text-rose-300 font-semibold"><Wrench className="w-4 h-4" />Flagged assets ({poorAssets.length})</div>
            <div className="mt-3 grid sm:grid-cols-2 gap-2">
              {poorAssets.map((a) => (
                <div key={a._id} className="text-sm flex items-center justify-between p-2 rounded border border-border/60">
                  <span>{a.name}</span>
                  <div className="flex gap-1"><StatusBadge status={a.condition} /><StatusBadge status={a.status} /></div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="bg-card/60">
        <CardContent className="p-6">
          <h3 className="font-semibold mb-4">Maintenance log</h3>
          {logs.length === 0 ? (
            <div className="text-center text-sm text-muted-foreground py-10">No incidents logged yet.</div>
          ) : (
            <div className="space-y-3">
              {logs.map((m) => (
                <div key={m._id} className="border-l-2 border-indigo-500/40 pl-4 py-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{m.asset?.name}</span>
                    <StatusBadge status={m.damageLevel} />
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">{m.description}</div>
                  <div className="text-[10px] text-muted-foreground mono mt-1">{new Date(m.createdAt).toLocaleString()}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
