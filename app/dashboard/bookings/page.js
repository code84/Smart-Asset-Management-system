'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import StatusBadge from '@/components/shared/StatusBadge';
import { SkeletonAssetDetail } from '@/components/shared/Skeletons';
import Spinner from '@/components/shared/Spinner';
import { api } from '@/lib/clientApi';
import { toast } from 'sonner';
import { ArrowLeft, CalendarDays, Package } from 'lucide-react';

export default function AssetDetail() {
  const { id } = useParams();
  const router = useRouter();
  const [asset, setAsset] = useState(null);
  const [maintenance, setMaintenance] = useState([]);
  const [form, setForm] = useState({ quantity: 1, purpose: '', startDate: '', endDate: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api(`/assets/${id}`).then((d) => { setAsset(d.asset); setMaintenance(d.maintenance || []); });
  }, [id]);

  async function submit(e) {
    e.preventDefault();
    if (!form.purpose || !form.startDate || !form.endDate) { toast.error('Fill all fields'); return; }
    if (new Date(form.endDate) < new Date(form.startDate)) { toast.error('End date must be after start'); return; }
    setSubmitting(true);
    try {
      await api('/bookings', { method: 'POST', body: JSON.stringify({ assetId: id, ...form, quantity: Number(form.quantity) }) });
      toast.success('Booking request submitted!');
      router.push('/dashboard/bookings');
    } catch (e) { toast.error(e.message); } finally { setSubmitting(false); }
  }

  if (!asset) return (
    <div className="space-y-6">
      <Button size="sm" variant="ghost" onClick={() => router.back()}><ArrowLeft className="w-4 h-4 mr-1" /> Back</Button>
      <SkeletonAssetDetail />
    </div>
  );

  const pct = asset.totalQuantity > 0 ? Math.round((asset.availableQuantity / asset.totalQuantity) * 100) : 0;

  return (
    <div className="space-y-6">
      <Button size="sm" variant="ghost" onClick={() => router.back()}><ArrowLeft className="w-4 h-4 mr-1" /> Back</Button>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="aspect-video rounded-lg overflow-hidden bg-muted">
            {asset.imageUrl ? <img src={asset.imageUrl} alt={asset.name} className="w-full h-full object-cover" /> : null}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-indigo-500/10 text-indigo-300 border-indigo-500/30">{asset.category}</Badge>
            <StatusBadge status={asset.status} />
            <StatusBadge status={asset.condition} />
          </div>
          <h1 className="text-3xl font-bold">{asset.name}</h1>
          <p className="text-muted-foreground">{asset.description}</p>
          <Card className="bg-card/60">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-sm mono mb-2">
                <span className="text-muted-foreground flex items-center gap-2"><Package className="w-4 h-4" /> Availability</span>
                <span className={pct < 30 ? 'text-amber-300' : 'text-emerald-300'}>{asset.availableQuantity} of {asset.totalQuantity}</span>
              </div>
              <Progress value={pct} />
            </CardContent>
          </Card>
          {maintenance.length > 0 && (
            <Card className="bg-card/60">
              <CardContent className="p-4">
                <div className="font-semibold mb-3 text-sm">Maintenance history</div>
                <div className="space-y-2">
                  {maintenance.map((m) => (
                    <div key={m._id} className="text-xs border-l-2 border-indigo-500/40 pl-3 py-1">
                      <div className="font-medium">{m.description}</div>
                      <div className="text-muted-foreground mono">{new Date(m.createdAt).toLocaleDateString()} · {m.damageLevel}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <Card className="bg-card/60 h-fit sticky top-20">
          <CardContent className="p-6">
            <h2 className="font-semibold text-lg flex items-center gap-2"><CalendarDays className="w-5 h-5 text-indigo-400" /> Request this asset</h2>
            <form onSubmit={submit} className="mt-5 space-y-4">
              <div className="space-y-2"><Label>Quantity</Label>
                <Input type="number" min={1} max={asset.availableQuantity} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2"><Label>Start date</Label><Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></div>
                <div className="space-y-2"><Label>End date</Label><Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></div>
              </div>
              <div className="space-y-2"><Label>Purpose / Event</Label>
                <Textarea rows={3} placeholder="e.g. Thomso 2025 — Main stage night 2 lighting" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} />
              </div>
              <Button type="submit" disabled={submitting || asset.availableQuantity === 0} className="w-full bg-indigo-600 hover:bg-indigo-500">
                {submitting ? <><Spinner size="sm" className="mr-2" />Submitting…</> : 'Submit booking request'}
              </Button>
              <p className="text-xs text-muted-foreground">A council admin will review and approve. You'll be notified.</p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}