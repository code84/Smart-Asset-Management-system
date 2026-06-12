'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/clientApi';
import { ArrowLeft, Download } from 'lucide-react';

export default function AssetQR() {
  const { id } = useParams();
  const router = useRouter();
  const [asset, setAsset] = useState(null);
  const [qr, setQr] = useState(null);

  useEffect(() => {
    api(`/assets/${id}`).then((d) => setAsset(d.asset));
    api(`/assets/${id}/qr`).then((d) => setQr(d));
  }, [id]);

  function download() {
    const a = document.createElement('a');
    a.href = qr.dataUrl;
    a.download = `${asset?.name.replace(/\s+/g, '_')}_qr.png`;
    a.click();
  }

  return (
    <div className="space-y-6">
      <Button size="sm" variant="ghost" onClick={() => router.back()}><ArrowLeft className="w-4 h-4 mr-1" /> Back</Button>
      <div className="max-w-md mx-auto">
        <Card className="bg-card/60">
          <CardContent className="p-8 text-center">
            <h1 className="text-2xl font-bold">{asset?.name || 'Loading…'}</h1>
            <p className="text-xs text-muted-foreground mono mt-1">ID: {id}</p>
            <div className="mt-6 p-4 bg-white rounded-lg inline-block">
              {qr?.dataUrl ? <img src={qr.dataUrl} alt="QR" className="w-64 h-64" /> : <div className="w-64 h-64 bg-muted animate-pulse rounded" />}
            </div>
            <div className="mt-6 space-y-2">
              <Button className="w-full bg-indigo-600 hover:bg-indigo-500" onClick={download} disabled={!qr}><Download className="w-4 h-4 mr-1" /> Download PNG</Button>
              <p className="text-xs text-muted-foreground">Print and stick on the physical asset. Use the scanner page to issue/return.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
