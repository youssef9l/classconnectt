"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { Brand } from "@/components/brand";
import { cn } from "@/lib/utils";
import { signOut } from "@/lib/auth/actions";

export type NavItem = { href: string; label: string; icon: React.ReactNode };

export function AppShell({
  nav,
  title,
  subtitle,
  children,
}: {
  nav: NavItem[];
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/";
  return (
    <div className="min-h-dvh bg-surface-subtle">
      <div className="mx-auto flex max-w-[1400px]">
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-surface-border bg-white px-4 py-5 lg:flex">
          <Brand className="px-2" />
          <nav className="mt-8 flex flex-1 flex-col gap-1">
            {nav.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link key={item.href} href={item.href} className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors", active ? "bg-brand-50 text-brand-700" : "text-ink-muted hover:bg-surface-subtle hover:text-ink")}>
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <form action={signOut} className="border-t border-surface-border pt-4">
            <button type="submit" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink-muted hover:bg-surface-subtle hover:text-ink">
              <LogOut size={18} />
              Déconnexion
            </button>
          </form>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-surface-border bg-white/95 px-4 py-3 backdrop-blur lg:px-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="lg:hidden"><Brand /></div>
                <div className="hidden lg:block">
                  <h1 className="text-lg font-semibold text-ink">{title}</h1>
                  {subtitle && <p className="text-sm text-ink-muted">{subtitle}</p>}
                </div>
              </div>
              <form action={signOut} className="lg:hidden">
                <button type="submit" className="rounded-lg p-2 text-ink-muted hover:bg-surface-subtle" aria-label="Déconnexion">
                  <LogOut size={20} />
                </button>
              </form>
            </div>
            <div className="mt-2 lg:hidden">
              <h1 className="text-lg font-semibold text-ink">{title}</h1>
              {subtitle && <p className="text-sm text-ink-muted">{subtitle}</p>}
            </div>
          </header>
          <main className="flex-1 px-4 py-5 pb-24 lg:px-8 lg:py-8 lg:pb-8">{children}</main>
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-surface-border bg-white px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-around">
          {nav.slice(0, 5).map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link key={item.href} href={item.href} className={cn("flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-1 py-1.5 text-[11px] font-medium", active ? "text-brand" : "text-ink-muted")}>
                {item.icon}
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}