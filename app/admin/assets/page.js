'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import StatusBadge from '@/components/shared/StatusBadge';
import { SkeletonTable } from '@/components/shared/Skeletons';
import Spinner from '@/components/shared/Spinner';
import { api } from '@/lib/clientApi';
import { toast } from 'sonner';
import { Plus, QrCode, Pencil, Trash2 } from 'lucide-react';

const CATEGORIES = ['Camera', 'Lighting', 'Audio', 'Costume', 'Prop', 'Stage', 'Instrument', 'Misc'];
const CONDITIONS = ['EXCELLENT', 'GOOD', 'FAIR', 'POOR'];
const STATUSES = ['AVAILABLE', 'MAINTENANCE', 'RETIRED'];
const EMPTY = { name: '', category: 'Camera', description: '', imageUrl: '', totalQuantity: 1, condition: 'EXCELLENT', status: 'AVAILABLE' };

export default function AdminAssets() {
  const [assets, setAssets] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const d = await api('/assets' + (search ? `?q=${encodeURIComponent(search)}` : ''));
    setAssets(d.assets || []);
    setLoading(false);
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  function openCreate() { setForm(EMPTY); setEditingId(null); setOpen(true); }
  function openEdit(a) { setForm({ ...a }); setEditingId(a._id); setOpen(true); }

  async function save() {
    setSaving(true);
    try {
      if (editingId) {
        await api(`/assets/${editingId}`, { method: 'PUT', body: JSON.stringify(form) });
        toast.success('Asset updated');
      } else {
        await api('/assets', { method: 'POST', body: JSON.stringify(form) });
        toast.success('Asset added');
      }
      setOpen(false); load();
    } catch (e) { toast.error(e.message); } finally { setSaving(false); }
  }

  async function remove(id) {
    if (!confirm('Delete this asset?')) return;
    try { await api(`/assets/${id}`, { method: 'DELETE' }); toast.success('Deleted'); load(); } catch (e) { toast.error(e.message); }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Assets</h1>
          <p className="text-muted-foreground mt-1">Manage inventory · {assets.length} item(s)</p>
        </div>
        <div className="flex gap-2">
          <Input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} className="w-48" />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button onClick={openCreate} className="bg-indigo-600 hover:bg-indigo-500"><Plus className="w-4 h-4 mr-1" />Add asset</Button></DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>{editingId ? 'Edit' : 'Add'} asset</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="space-y-1"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1"><Label>Category</Label>
                    <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
                  </div>
                  <div className="space-y-1"><Label>Total quantity</Label><Input type="number" min={1} value={form.totalQuantity} onChange={(e) => setForm({ ...form, totalQuantity: Number(e.target.value) })} /></div>
                </div>
                <div className="space-y-1"><Label>Image URL</Label><Input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." /></div>
                <div className="space-y-1"><Label>Description</Label><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1"><Label>Condition</Label>
                    <Select value={form.condition} onValueChange={(v) => setForm({ ...form, condition: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{CONDITIONS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
                  </div>
                  <div className="space-y-1"><Label>Status</Label>
                    <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{STATUSES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={save} disabled={saving} className="bg-indigo-600 hover:bg-indigo-500">
                  {saving ? <><Spinner size="sm" className="mr-2" />Saving…</> : 'Save'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card className="bg-card/60">
        <CardContent className="p-0">
          {loading ? (
            <SkeletonTable rows={8} cols={6} />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Asset</TableHead><TableHead>Category</TableHead><TableHead>Qty</TableHead><TableHead>Condition</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assets.map((a) => (
                  <TableRow key={a._id}>
                    <TableCell><div className="flex items-center gap-3"><div className="w-10 h-10 rounded bg-muted overflow-hidden">{a.imageUrl && <img src={a.imageUrl} className="w-full h-full object-cover" alt="" />}</div><div className="font-medium">{a.name}</div></div></TableCell>
                    <TableCell><span className="px-2 py-0.5 text-[10px] rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">{a.category}</span></TableCell>
                    <TableCell className="mono text-xs">{a.availableQuantity}/{a.totalQuantity}</TableCell>
                    <TableCell><StatusBadge status={a.condition} /></TableCell>
                    <TableCell><StatusBadge status={a.status} /></TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Link href={`/admin/assets/${a._id}/qr`}><Button size="icon" variant="ghost" title="QR Code"><QrCode className="w-4 h-4" /></Button></Link>
                        <Button size="icon" variant="ghost" onClick={() => openEdit(a)}><Pencil className="w-4 h-4" /></Button>
                        <Button size="icon" variant="ghost" onClick={() => remove(a._id)}><Trash2 className="w-4 h-4 text-rose-400" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}