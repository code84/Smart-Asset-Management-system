'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bell, LogOut, Boxes, Home, Camera, ClipboardList, BellIcon, BarChart3, History, Wrench, QrCode, ShieldCheck, Menu, X } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/clientApi';

const USER_NAV = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/dashboard/assets', label: 'Browse Assets', icon: Camera },
  { href: '/dashboard/bookings', label: 'My Bookings', icon: ClipboardList },
  { href: '/dashboard/notifications', label: 'Notifications', icon: BellIcon },
];

const ADMIN_NAV = [
  { href: '/admin', label: 'Analytics', icon: BarChart3 },
  { href: '/admin/assets', label: 'Assets', icon: Camera },
  { href: '/admin/bookings', label: 'Bookings', icon: ClipboardList },
  { href: '/admin/scan', label: 'Scan & Issue', icon: QrCode },
  { href: '/admin/maintenance', label: 'Maintenance', icon: Wrench },
  { href: '/admin/audit', label: 'Audit Log', icon: ShieldCheck },
  { href: '/admin/notifications', label: 'Notifications', icon: BellIcon },
];

export default function AppShell({ children, role }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [notifs, setNotifs] = useState({ notifications: [], unread: 0 });
  const [open, setOpen] = useState(false);
  const nav = role === 'ADMIN' ? ADMIN_NAV : USER_NAV;

  useEffect(() => {
    const t = localStorage.getItem('token');
    if (!t) { router.push('/login'); return; }
    api('/auth/me').then((d) => {
      if (!d?.user) { localStorage.clear(); router.push('/login'); return; }
      if (role === 'ADMIN' && d.user.role !== 'ADMIN') { router.push('/dashboard'); return; }
      setUser(d.user);
      refreshNotifs();
    }).catch(() => { localStorage.clear(); router.push('/login'); });
    // eslint-disable-next-line
  }, []);

  async function refreshNotifs() {
    try { const data = await api('/notifications'); setNotifs(data); } catch {}
  }

  function logout() {
    localStorage.clear();
    toast.success('Signed out');
    router.push('/');
  }

  async function markAllRead() {
    await api('/notifications/read-all', { method: 'PUT' });
    refreshNotifs();
  }

  if (!user) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading…</div>;

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className={`${open ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:sticky top-0 z-40 w-64 h-screen bg-card/40 border-r border-border/60 backdrop-blur transition-transform`}>
        <div className="p-5 flex items-center gap-2 border-b border-border/60">
          <div className="w-8 h-8 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center"><Boxes className="w-4 h-4 text-white" /></div>
          <div>
            <div className="font-semibold leading-none">CulturalAssets</div>
            <div className="text-[10px] text-muted-foreground mono">{role === 'ADMIN' ? 'ADMIN CONSOLE' : 'MEMBER PORTAL'}</div>
          </div>
          <Button size="icon" variant="ghost" className="md:hidden ml-auto" onClick={() => setOpen(false)}><X className="w-4 h-4" /></Button>
        </div>
        <nav className="p-3 space-y-1">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== '/admin' && item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition ${active ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}>
                <Icon className="w-4 h-4" /> {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="absolute bottom-0 inset-x-0 p-4 border-t border-border/60">
          {role !== 'ADMIN' && user.role === 'ADMIN' && (
            <Link href="/admin"><Button size="sm" variant="outline" className="w-full mb-2">Switch to Admin</Button></Link>
          )}
          {role === 'ADMIN' && (
            <Link href="/dashboard"><Button size="sm" variant="outline" className="w-full mb-2">Switch to User View</Button></Link>
          )}
          <Button size="sm" variant="ghost" className="w-full justify-start" onClick={logout}><LogOut className="w-4 h-4 mr-2" />Sign out</Button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 border-b border-border/60 bg-background/70 backdrop-blur flex items-center px-4 md:px-8 gap-4">
          <Button size="icon" variant="ghost" className="md:hidden" onClick={() => setOpen(true)}><Menu className="w-5 h-5" /></Button>
          <div className="flex-1">
            <div className="text-xs text-muted-foreground mono">{role === 'ADMIN' ? '/admin' : '/dashboard'}{pathname.replace(role === 'ADMIN' ? '/admin' : '/dashboard', '')}</div>
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button size="icon" variant="ghost" className="relative">
                <Bell className="w-5 h-5" />
                {notifs.unread > 0 && <Badge className="absolute -top-1 -right-1 h-5 min-w-5 p-0 flex items-center justify-center bg-indigo-500">{notifs.unread}</Badge>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="end">
              <div className="p-3 flex items-center justify-between border-b border-border">
                <div className="font-semibold">Notifications</div>
                <Button size="sm" variant="ghost" onClick={markAllRead}>Mark all read</Button>
              </div>
              <ScrollArea className="h-80">
                {notifs.notifications.length === 0 && <div className="p-6 text-center text-sm text-muted-foreground">No notifications</div>}
                {notifs.notifications.slice(0, 10).map((n) => (
                  <div key={n._id} className={`p-3 border-b border-border/60 ${!n.read ? 'bg-indigo-500/5' : ''}`}>
                    <div className="text-sm font-medium">{n.title}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{n.message}</div>
                    <div className="text-[10px] text-muted-foreground mt-1 mono">{new Date(n.createdAt).toLocaleString()}</div>
                  </div>
                ))}
              </ScrollArea>
            </PopoverContent>
          </Popover>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="gap-2 px-2">
                <Avatar className="w-8 h-8"><AvatarFallback className="bg-indigo-500/20 text-indigo-300 text-xs">{user.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}</AvatarFallback></Avatar>
                <div className="text-sm text-left hidden sm:block">
                  <div className="font-medium leading-none">{user.name.split(' ')[0]}</div>
                  <div className="text-[10px] text-muted-foreground mono">{user.role}</div>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout}><LogOut className="w-4 h-4 mr-2" />Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="p-4 md:p-8 max-w-7xl mx-auto">{children}</main>
      </div>
    </div>
  );
}
