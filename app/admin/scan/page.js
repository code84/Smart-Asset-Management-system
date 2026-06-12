'use client';
import { useEffect, useRef, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import StatusBadge from '@/components/shared/StatusBadge';
import { api } from '@/lib/clientApi';
import { toast } from 'sonner';
import { Camera, CameraOff, Check, Undo2 } from 'lucide-react';

export default function ScanPage() {
  const [mode, setMode] = useState('issue'); // issue | return
  const [scanning, setScanning] = useState(false);
  const [assetId, setAssetId] = useState(null);
  const [asset, setAsset] = useState(null);
  const [bookings, setBookings] = useState([]);
  const scannerRef = useRef(null);

  async function startScanner() {
    setScanning(true);
    setAssetId(null); setAsset(null); setBookings([]);
    const { Html5Qrcode } = await import('html5-qrcode');
    const scanner = new Html5Qrcode('qr-reader');
    scannerRef.current = scanner;
    try {
      await scanner.start({ facingMode: 'environment' }, { fps: 10, qrbox: 240 }, async (decoded) => {
        try {
          const parsed = JSON.parse(decoded);
          if (parsed.type === 'ASSET' && parsed.id) {
            await scanner.stop();
            setScanning(false);
            handleScanned(parsed.id);
          }
        } catch {
          // not an asset QR
        }
      });
    } catch (e) {
      toast.error('Camera unavailable: ' + e.message);
      setScanning(false);
    }
  }

  async function stopScanner() {
    try { await scannerRef.current?.stop(); } catch {}
    setScanning(false);
  }

  async function handleScanned(id) {
    setAssetId(id);
    try {
      const a = await api(`/assets/${id}`);
      setAsset(a.asset);
      const b = await api('/bookings');
      const relevant = (b.bookings || []).filter((x) => x.assetId === id && (mode === 'issue' ? x.status === 'APPROVED' : ['ISSUED', 'OVERDUE'].includes(x.status)));
      setBookings(relevant);
      if (relevant.length === 0) toast.warning(`No ${mode === 'issue' ? 'approved' : 'active'} bookings for this asset`);
    } catch (e) { toast.error(e.message); }
  }

  function mockScan() {
    const id = prompt('Enter asset ID (for testing without camera):');
    if (id) handleScanned(id);
  }

  async function confirm(bookingId, action) {
    try {
      await api(`/bookings/${bookingId}/${action}`, { method: 'PUT', body: JSON.stringify({}) });
      toast.success(`Asset ${action === 'issue' ? 'issued' : 'returned'}!`);
      handleScanned(assetId);
    } catch (e) { toast.error(e.message); }
  }

  useEffect(() => () => { stopScanner(); }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Scan & {mode === 'issue' ? 'issue' : 'return'}</h1>
        <p className="text-muted-foreground mt-1">Use the camera to scan an asset's QR code.</p>
      </div>

      <Tabs value={mode} onValueChange={(v) => { stopScanner(); setMode(v); setAssetId(null); setAsset(null); setBookings([]); }}>
        <TabsList>
          <TabsTrigger value="issue">Issue assets</TabsTrigger>
          <TabsTrigger value="return">Return assets</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="bg-card/60">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-3">Scanner</h3>
            <div id="qr-reader" className="w-full rounded-lg overflow-hidden bg-black aspect-square max-w-sm mx-auto"></div>
            <div className="mt-4 flex gap-2">
              {!scanning ? (
                <Button onClick={startScanner} className="flex-1 bg-indigo-600 hover:bg-indigo-500"><Camera className="w-4 h-4 mr-1" />Start camera</Button>
              ) : (
                <Button onClick={stopScanner} variant="outline" className="flex-1"><CameraOff className="w-4 h-4 mr-1" />Stop</Button>
              )}
              <Button variant="outline" onClick={mockScan}>Manual ID</Button>
            </div>
            <p className="text-xs text-muted-foreground mt-3">Use "Manual ID" if camera is unavailable. Get IDs from /admin/assets.</p>
          </CardContent>
        </Card>

        <Card className="bg-card/60">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-3">Scanned asset</h3>
            {!asset ? (
              <div className="text-sm text-muted-foreground text-center py-12">Scan an asset to see pending bookings</div>
            ) : (
              <>
                <div className="flex items-center gap-3 pb-4 border-b border-border/60">
                  {asset.imageUrl && <img src={asset.imageUrl} alt="" className="w-14 h-14 rounded object-cover" />}
                  <div>
                    <div className="font-semibold">{asset.name}</div>
                    <div className="text-xs text-muted-foreground mono">{asset.category}</div>
                  </div>
                </div>
                <div className="mt-4 space-y-3">
                  <div className="text-xs text-muted-foreground">{mode === 'issue' ? 'Approved' : 'Active'} bookings for this asset:</div>
                  {bookings.length === 0 && <div className="text-sm text-muted-foreground py-6 text-center">None</div>}
                  {bookings.map((b) => (
                    <div key={b._id} className="p-3 border border-border rounded-lg flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-medium text-sm">{b.user?.name} · <span className="mono text-xs text-muted-foreground">Qty {b.quantity}</span></div>
                        <div className="text-xs text-muted-foreground truncate">{b.purpose}</div>
                        <div className="text-[10px] text-muted-foreground mono mt-1">{new Date(b.startDate).toLocaleDateString()} → {new Date(b.endDate).toLocaleDateString()} · <StatusBadge status={b.status} /></div>
                      </div>
                      {mode === 'issue' ? (
                        <Button size="sm" onClick={() => confirm(b._id, 'issue')} className="bg-indigo-600 hover:bg-indigo-500"><Check className="w-4 h-4 mr-1" />Issue</Button>
                      ) : (
                        <Button size="sm" onClick={() => confirm(b._id, 'return')} className="bg-slate-600 hover:bg-slate-500"><Undo2 className="w-4 h-4 mr-1" />Return</Button>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
