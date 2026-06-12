'use client';
import AppShell from '@/components/shared/AppShell';
export default function DashboardLayout({ children }) {
  return <AppShell role="USER">{children}</AppShell>;
}
