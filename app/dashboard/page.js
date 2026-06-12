'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import StatusBadge from '@/components/shared/StatusBadge';
import { api } from '@/lib/clientApi';
import { Camera, ClipboardList, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function UserHome() {
  const [bookings, setBookings] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    setUser(JSON.parse(localStorage.getItem('user') || '{}'));
    api('/bookings').then((d) => setBookings(d.bookings || []));
  }, []);

  const active = bookings.filter((b) => ['PENDING', 'APPROVED', 'ISSUED'].includes(b.status));
  const overdue = bookings.filter((b) => b.status === 'OVERDUE');
  const completed = bookings.filter((b) => b.status === 'RETURNED');

  const upcoming = bookings
    .filter((b) => ['APPROVED', 'ISSUED'].includes(b.status) && b.endDate)
    .sort((a, b) => new Date(a.endDate) - new Date(b.endDate))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Hi {user?.name?.split(' ')[0] || ''}, welcome back 👋</h1>
        <p className="text-muted-foreground mt-1">Here's a quick view of your bookings and upcoming returns.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={ClipboardList} label="Active bookings" value={active.length} accent="indigo" />
        <Stat icon={CheckCircle2} label="Completed" value={completed.length} accent="emerald" />
        <Stat icon={AlertCircle} label="Overdue" value={overdue.length} accent="red" />
        <Stat icon={Camera} label="Total requests" value={bookings.length} accent="fuchsia" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="bg-card/60 lg:col-span-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Upcoming returns</h2>
              <Link href="/dashboard/bookings"><Button size="sm" variant="ghost">View all <ArrowRight className="w-3 h-3 ml-1" /></Button></Link>
            </div>
            {upcoming.length === 0 ? (
              <div className="text-center py-10 text-sm text-muted-foreground">No upcoming returns. Time to book something!</div>
            ) : (
              <div className="divide-y divide-border/60">
                {upcoming.map((b) => (
                  <div key={b._id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-medium text-sm">{b.asset?.name}</div>
                      <div className="text-xs text-muted-foreground">Due {new Date(b.endDate).toLocaleDateString()} · Qty {b.quantity}</div>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-indigo-500/20 to-purple-600/10 border-indigo-500/30">
          <CardContent className="p-6">
            <h3 className="font-semibold text-lg">Need gear?</h3>
            <p className="text-sm text-muted-foreground mt-1">Browse cameras, lighting, audio, costumes and book in one click.</p>
            <Link href="/dashboard/assets"><Button className="mt-4 w-full bg-indigo-600 hover:bg-indigo-500">Browse assets <ArrowRight className="w-4 h-4 ml-1" /></Button></Link>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/60">
        <CardContent className="p-6">
          <h2 className="font-semibold mb-4">Recent activity</h2>
          {bookings.length === 0 ? (
            <div className="text-sm text-muted-foreground text-center py-8">No bookings yet.</div>
          ) : (
            <div className="divide-y divide-border/60">
              {bookings.slice(0, 6).map((b) => (
                <div key={b._id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{b.asset?.name} · <span className="text-muted-foreground">{b.purpose}</span></div>
                    <div className="text-xs text-muted-foreground mono">{new Date(b.createdAt).toLocaleString()}</div>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({ icon: Icon, label, value, accent }) {
  const colors = {
    indigo: 'from-indigo-500/20 to-indigo-500/0 border-indigo-500/30 text-indigo-300',
    emerald: 'from-emerald-500/20 to-emerald-500/0 border-emerald-500/30 text-emerald-300',
    red: 'from-rose-500/20 to-rose-500/0 border-rose-500/30 text-rose-300',
    fuchsia: 'from-fuchsia-500/20 to-fuchsia-500/0 border-fuchsia-500/30 text-fuchsia-300',
  };
  return (
    <Card className={`bg-gradient-to-br ${colors[accent]} border`}>
      <CardContent className="p-5">
        <Icon className="w-5 h-5 opacity-70" />
        <div className="text-3xl font-bold mt-3">{value}</div>
        <div className="text-xs text-muted-foreground mt-1">{label}</div>
      </CardContent>
    </Card>
  );
}
