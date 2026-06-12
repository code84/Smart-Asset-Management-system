'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Camera, BarChart3, QrCode, ShieldCheck, Bell, Sparkles, ArrowRight, Boxes } from 'lucide-react';

export default function Landing() {
  const router = useRouter();
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    setAuthed(!!localStorage.getItem('token'));
  }, []);

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="sticky top-0 z-30 backdrop-blur-md border-b border-border/40 bg-background/70">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Boxes className="w-5 h-5 text-white" />
            </div>
            <div className="font-bold text-lg">CulturalAssets<span className="text-indigo-400">.IITR</span></div>
          </Link>
          <div className="flex items-center gap-3">
            {authed ? (
              <Button onClick={() => router.push('/dashboard')} size="sm">Open Dashboard <ArrowRight className="w-4 h-4 ml-1" /></Button>
            ) : (
              <>
                <Link href="/login"><Button variant="ghost" size="sm">Login</Button></Link>
                <Link href="/register"><Button size="sm" className="bg-indigo-600 hover:bg-indigo-500">Get Started</Button></Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 hero-grid" />
        <div className="container mx-auto px-6 py-24 relative">
          <div className="max-w-3xl">
            <Badge className="mb-6 bg-indigo-500/10 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/20">
              <Sparkles className="w-3 h-3 mr-1" /> Built for IIT Roorkee Cultural Council
            </Badge>
            <h1 className="text-5xl md:text-7xl font-bold leading-tight tracking-tight">
              Cultural assets, <br />
              <span className="gradient-text">finally organised.</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl">
              Smart booking, QR-driven issue & return, real-time inventory, and analytics — for cameras, lighting, audio, costumes, and every shared resource across clubs and events.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={authed ? '/dashboard' : '/register'}>
                <Button size="lg" className="bg-indigo-600 hover:bg-indigo-500 h-12 px-6">
                  {authed ? 'Go to Dashboard' : 'Create an account'} <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="h-12 px-6">Sign in</Button>
              </Link>
            </div>
            <div className="mt-6 text-xs text-muted-foreground mono">
              Try admin: <span className="text-indigo-300">admin@iitr.ac.in</span> / <span className="text-indigo-300">admin123</span> &nbsp;·&nbsp; user: <span className="text-indigo-300">arjun@iitr.ac.in</span> / <span className="text-indigo-300">user123</span>
            </div>
          </div>

          {/* Floating preview cards */}
          <div className="mt-16 grid md:grid-cols-3 gap-4">
            {[
              { icon: Camera, label: '18 Assets Tracked', val: 'Cameras · Lighting · Audio', color: 'from-indigo-500/20 to-indigo-500/0' },
              { icon: QrCode, label: 'Scan to Issue', val: 'QR-powered issue & return', color: 'from-emerald-500/20 to-emerald-500/0' },
              { icon: BarChart3, label: 'Live Analytics', val: 'Utilization, trends, overdue', color: 'from-fuchsia-500/20 to-fuchsia-500/0' },
            ].map((c, i) => (
              <Card key={i} className={`glass bg-gradient-to-br ${c.color}`}>
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="w-11 h-11 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
                    <c.icon className="w-5 h-5 text-indigo-300" />
                  </div>
                  <div>
                    <div className="font-semibold">{c.label}</div>
                    <div className="text-xs text-muted-foreground">{c.val}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-6 py-20">
        <div className="max-w-2xl">
          <h2 className="text-3xl md:text-4xl font-bold">Everything your clubs need, in one place.</h2>
          <p className="mt-3 text-muted-foreground">From request to return, the workflow is end-to-end automated with full audit trails.</p>
        </div>
        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { icon: Calendar, t: 'Booking workflow', d: 'Members request assets with dates & purpose. Admins approve in one click.' },
            { icon: QrCode, t: 'QR issue & return', d: 'Scan the asset QR to issue or accept returns — no manual logbooks.' },
            { icon: BarChart3, t: 'Real-time analytics', d: 'Utilization charts, overdue alerts, monthly trends, category insights.' },
            { icon: Bell, t: 'Smart notifications', d: 'Inbox alerts on approval, rejection, due dates and overdue items.' },
            { icon: ShieldCheck, t: 'Audit logs', d: 'Every action — create, approve, issue, return — is tracked and queryable.' },
            { icon: Camera, t: 'Asset health', d: 'Track condition (Excellent → Poor), log damage, schedule maintenance.' },
          ].map((f, i) => (
            <Card key={i} className="bg-card/60 border-border/60 hover:border-indigo-500/40 transition">
              <CardContent className="p-6">
                <div className="w-10 h-10 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-indigo-300" />
                </div>
                <div className="font-semibold text-lg">{f.t}</div>
                <div className="text-sm text-muted-foreground mt-1">{f.d}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <footer className="border-t border-border/40 py-8 mt-8">
        <div className="container mx-auto px-6 text-center text-xs text-muted-foreground">
          Built for IIT Roorkee Cultural Council · MVP
        </div>
      </footer>
    </div>
  );
}
