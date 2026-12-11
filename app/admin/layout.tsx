"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, PencilLine, Image as ImageIcon, Phone, LogOut, Menu, Loader2, ExternalLink, Eye, CalendarDays, Mail } from "lucide-react";
import toast from "react-hot-toast";

const navItems = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/dashboard/content", label: "Content", icon: PencilLine },
  { href: "/admin/dashboard/images", label: "Photos", icon: ImageIcon },
  { href: "/admin/dashboard/availability", label: "Availability", icon: CalendarDays },
  { href: "/admin/dashboard/contact", label: "Contact", icon: Phone },
  { href: "/admin/dashboard/mailbox", label: "Dove inbox", icon: Mail },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const isLoginPage = pathname === "/admin/login";
  const isSiteView = pathname === "/admin/dashboard/site-view";

  useEffect(() => {
    if (isLoginPage) return;
    fetch("/api/auth/verify")
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) setAuthenticated(true);
        else router.push("/admin/login");
      })
      .catch(() => router.push("/admin/login"));
  }, [router, isLoginPage]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Logged out");
    router.push("/admin/login");
    router.refresh();
  };

  if (isLoginPage) return <>{children}</>;
  if (authenticated === null) return <div className="flex min-h-screen items-center justify-center bg-[#edf4f0]"><Loader2 className="h-7 w-7 animate-spin text-dove-green" /></div>;
  if (!authenticated) return null;
  if (isSiteView) return <>{children}</>;

  return (
    <div className="min-h-screen bg-[#edf4f0] text-dove-ink">
      {sidebarOpen ? <button aria-label="Close menu" className="fixed inset-0 z-40 bg-dove-green/40 lg:hidden" onClick={() => setSidebarOpen(false)} /> : null}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[250px] flex-col bg-dove-green text-white transition-transform lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="border-b border-white/10 px-5 py-5">
          <Link href="/admin/dashboard" className="flex items-center gap-3" onClick={() => setSidebarOpen(false)}>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-dove-cyan text-dove-green"><span className="font-display text-xl font-extrabold">D</span></div>
            <div><p className="font-display text-base font-bold">Dove Lawns</p><p className="text-[10px] uppercase tracking-[0.14em] text-white/50">Website admin</p></div>
          </Link>
        </div>
        <nav className="flex-1 px-4 py-6">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">Manage</p>
          <div className="space-y-1">
            {navItems.map((item) => {
              const active = item.href === "/admin/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
              return <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)} className={`flex items-center gap-3 px-3 py-3 text-sm font-bold transition ${active ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white"}`}><item.icon className="h-[18px] w-[18px]" />{item.label}</Link>;
            })}
          </div>
        </nav>
        <div className="border-t border-white/10 p-4">
          <Link href="/" target="_blank" className="mb-1 flex items-center gap-3 px-3 py-3 text-sm font-bold text-white/70 hover:bg-white/5 hover:text-white"><ExternalLink className="h-[18px] w-[18px]" /> View live site</Link>
          <button onClick={handleLogout} className="flex w-full items-center gap-3 px-3 py-3 text-sm font-bold text-white/60 hover:bg-white/5 hover:text-white"><LogOut className="h-[18px] w-[18px]" /> Sign out</button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[250px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#d7e2dc] bg-white px-4 lg:px-7">
          <div className="flex items-center gap-3"><button type="button" onClick={() => setSidebarOpen(true)} className="border border-[#d8e4de] p-2 text-dove-green lg:hidden"><Menu className="h-5 w-5" /></button><div><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-dove-green/45">Dove Lawns & Accommodation</p><p className="font-display text-sm font-bold text-dove-green">Website management</p></div></div>
          <Link href="/admin/dashboard/site-view" className="inline-flex items-center gap-2 border border-dove-green bg-white px-3 py-2 text-xs font-extrabold text-dove-green hover:bg-[#f3f8f5]"><Eye className="h-4 w-4" /> <span>Site View</span></Link>
        </header>
        <main className="mx-auto max-w-[1320px] p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
