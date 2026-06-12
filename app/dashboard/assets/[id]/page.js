'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import StatusBadge from '@/components/shared/StatusBadge';
import { SkeletonAssetGrid } from '@/components/shared/Skeletons';
import { api } from '@/lib/clientApi';
import { Search } from 'lucide-react';

export default function BrowseAssets() {
  const [assets, setAssets] = useState([]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (cat && cat !== 'all') params.set('category', cat);
    const d = await api('/assets?' + params.toString());
    setAssets(d.assets || []);
    setLoading(false);
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Browse assets</h1>
        <p className="text-muted-foreground mt-1">{assets.length} item(s) · select one to request a booking.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
          <Input placeholder="Search assets..." value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} className="pl-9" />
        </div>
        <Select value={cat} onValueChange={(v) => { setCat(v); }}>
          <SelectTrigger className="w-48"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {['Camera', 'Lighting', 'Audio', 'Costume', 'Prop', 'Stage', 'Instrument', 'Misc'].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button onClick={load} className="bg-indigo-600 hover:bg-indigo-500">Apply</Button>
      </div>

      {loading ? (
        <SkeletonAssetGrid />
      ) : assets.length === 0 ? (
        <Card><CardContent className="p-12 text-center text-muted-foreground">No assets found.</CardContent></Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {assets.map((a) => {
            const pct = a.totalQuantity > 0 ? Math.round((a.availableQuantity / a.totalQuantity) * 100) : 0;
            return (
              <Card key={a._id} className="bg-card/60 overflow-hidden hover:border-indigo-500/40 transition group">
                <div className="aspect-video bg-muted overflow-hidden">
                  {a.imageUrl ? <img src={a.imageUrl} alt={a.name} className="w-full h-full object-cover group-hover:scale-105 transition" /> : <div className="w-full h-full flex items-center justify-center text-muted-foreground">No image</div>}
                </div>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant="outline" className="text-[10px] bg-indigo-500/10 text-indigo-300 border-indigo-500/30">{a.category}</Badge>
                    <StatusBadge status={a.status} />
                  </div>
                  <h3 className="font-semibold mt-2 line-clamp-1">{a.name}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{a.description}</p>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] mono mb-1">
                      <span className="text-muted-foreground">Availability</span>
                      <span className={pct < 30 ? 'text-amber-300' : 'text-emerald-300'}>{a.availableQuantity}/{a.totalQuantity}</span>
                    </div>
                    <Progress value={pct} className="h-1.5" />
                  </div>
                  <Link href={`/dashboard/assets/${a._id}`}>
                    <Button className="w-full mt-4 bg-indigo-600 hover:bg-indigo-500" disabled={a.availableQuantity === 0 || a.status !== 'AVAILABLE'}>
                      {a.availableQuantity === 0 ? 'Unavailable' : 'Request booking'}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}