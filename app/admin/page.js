'use client';
import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import StatusBadge from '@/components/shared/StatusBadge';
import { api } from '@/lib/clientApi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend } from 'recharts';
import { Package, ClipboardList, AlertTriangle, Wrench } from 'lucide-react';

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#A855F7'];

export default function AdminAnalytics() {
  const [data, setData] = useState(null);

  useEffect(() => { api('/analytics').then(setData).catch(() => {}); }, []);

  if (!data) return <div className="text-muted-foreground">Loading analytics…</div>;

  const stats = [
    { icon: Package, label: 'Total assets', value: data.summary.totalAssets, accent: 'indigo' },
    { icon: ClipboardList, label: 'Active bookings', value: data.summary.activeBookings, accent: 'emerald' },
    { icon: AlertTriangle, label: 'Overdue returns', value: data.summary.overdueCount, accent: 'red' },
    { icon: Wrench, label: 'In maintenance', value: data.summary.maintenanceAssets, accent: 'amber' },
  ];
  const colors = {
    indigo: 'from-indigo-500/20 to-indigo-500/0 border-indigo-500/30 text-indigo-300',
    emerald: 'from-emerald-500/20 to-emerald-500/0 border-emerald-500/30 text-emerald-300',
    red: 'from-rose-500/20 to-rose-500/0 border-rose-500/30 text-rose-300',
    amber: 'from-amber-500/20 to-amber-500/0 border-amber-500/30 text-amber-300',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Analytics</h1>
        <p className="text-muted-foreground mt-1">Real-time view of inventory and booking activity.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className={`bg-gradient-to-br ${colors[s.accent]} border`}>
            <CardContent className="p-5">
              <s.icon className="w-5 h-5 opacity-70" />
              <div className="text-4xl font-bold mt-3 mono">{s.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="bg-card/60 lg:col-span-2">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">Top 10 most-requested assets</h3>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={data.topAssets} margin={{ top: 0, right: 10, left: -20, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#9CA3AF' }} angle={-30} textAnchor="end" />
                <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} />
                <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid #1f2937', borderRadius: 8 }} />
                <Bar dataKey="count" fill="#6366F1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="bg-card/60">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">Booking status</h3>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={data.statusDistribution} dataKey="count" nameKey="status" outerRadius={90} innerRadius={45} paddingAngle={2}>
                  {data.statusDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid #1f2937', borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="bg-card/60">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">Monthly booking trends</h3>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data.monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#9CA3AF' }} />
                <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} />
                <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid #1f2937', borderRadius: 8 }} />
                <Line type="monotone" dataKey="count" stroke="#10B981" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="bg-card/60">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">Category utilization</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.categoryUtilization} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#9CA3AF' }} />
                <YAxis type="category" dataKey="category" tick={{ fontSize: 11, fill: '#9CA3AF' }} width={80} />
                <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid #1f2937', borderRadius: 8 }} />
                <Bar dataKey="count" fill="#A855F7" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/60">
        <CardContent className="p-6">
          <h3 className="font-semibold mb-4">Overdue returns</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead><TableHead>Asset</TableHead><TableHead>Qty</TableHead><TableHead>Due</TableHead><TableHead>Days overdue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.overdueRows.length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-6">No overdue returns 🎉</TableCell></TableRow>}
              {data.overdueRows.map((b) => (
                <TableRow key={b._id}>
                  <TableCell><div className="font-medium">{b.user?.name}</div><div className="text-xs text-muted-foreground mono">{b.user?.email}</div></TableCell>
                  <TableCell>{b.asset?.name}</TableCell>
                  <TableCell className="mono">{b.quantity}</TableCell>
                  <TableCell className="mono text-xs">{new Date(b.endDate).toLocaleDateString()}</TableCell>
                  <TableCell><span className="px-2 py-0.5 rounded mono text-xs bg-rose-500/15 text-rose-300 border border-rose-500/40">{b.daysOverdue}d</span></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="bg-card/60">
        <CardContent className="p-6">
          <h3 className="font-semibold mb-4">Live inventory</h3>
          <div className="space-y-3">
            {data.inventory.map((a) => {
              const pct = a.totalQuantity > 0 ? Math.round((a.availableQuantity / a.totalQuantity) * 100) : 0;
              return (
                <div key={a._id} className="grid grid-cols-12 items-center gap-3 text-sm">
                  <div className="col-span-5 truncate font-medium">{a.name}</div>
                  <div className="col-span-2"><StatusBadge status={a.condition} /></div>
                  <div className="col-span-4"><Progress value={pct} /></div>
                  <div className="col-span-1 text-right mono text-xs">{a.availableQuantity}/{a.totalQuantity}</div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
