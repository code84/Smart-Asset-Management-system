'use client';
import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/clientApi';
import { Bell } from 'lucide-react';
import { SkeletonTable } from '@/components/shared/Skeletons';

export default function Notifications() {
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const d = await api('/notifications');
      setNotifs(d.notifications || []);
    } catch {}
    setLoading(false);
  }
  useEffect(() => { load(); }, []);
  async function markAll() {
    try { await api('/notifications/read-all', { method: 'PUT' }); load(); } catch {}
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="text-muted-foreground mt-1">{notifs.filter((n) => !n.read).length} unread</p>
        </div>
        <Button variant="outline" size="sm" onClick={markAll}>Mark all read</Button>
      </div>
      {loading ? (
        <Card><CardContent className="p-0"><SkeletonTable rows={5} cols={2} /></CardContent></Card>
      ) : (
        <div className="space-y-3">
          {notifs.length === 0 && <Card><CardContent className="py-16 text-center text-muted-foreground"><Bell className="w-8 h-8 mx-auto mb-3 opacity-50" />Nothing yet</CardContent></Card>}
          {notifs.map((n) => (
            <Card key={n._id} className={`bg-card/60 ${!n.read ? 'border-l-4 border-l-indigo-500' : ''}`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="font-semibold">{n.title}</div>
                  <div className="text-xs text-muted-foreground mono">{new Date(n.createdAt).toLocaleString()}</div>
                </div>
                <div className="text-sm text-muted-foreground mt-1">{n.message}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}