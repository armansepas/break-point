"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BookOpen, Compass, Flame, RotateCcw, Swords, Trophy, Zap, LogIn, LogOut } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import type { UserDashboardState } from "@/lib/progress-service";

const DOCS_URL = (process.env.NEXT_PUBLIC_DOCS_URL ?? "http://localhost:3000").replace(/\/$/, "");

export function Navbar() {
  const pathname = usePathname();
  const [me, setMe] = useState<UserDashboardState | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) setMe(data as UserDashboardState);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  const navItems = [
    { href: "/", label: "Journeys", icon: Compass },
    { href: "/review", label: "Daily Review", icon: RotateCcw, badge: me?.dueReviewsCount || undefined },
    { href: "/games", label: "Boss Arena", icon: Swords },
    { href: "/quests", label: "Quests", icon: Trophy },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-800/90 bg-neutral-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight text-white">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-black">
              BP
            </span>
            <span>Break Point Play</span>
          </Link>

          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-neutral-800 text-white"
                      : "text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                  {item.badge ? (
                    <span className="ml-0.5 rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
            <a
              href={`${DOCS_URL}/docs`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200 md:flex"
            >
              <BookOpen className="h-4 w-4" />
              <span>Codex ↗</span>
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-2.5 text-xs">
          {me ? (
            <>
              <div className="flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-semibold text-amber-300">
                <Flame className="h-3.5 w-3.5" />
                <span>{me.profile.currentStreak}d</span>
              </div>
              <div className="flex items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 font-semibold text-blue-300">
                <Zap className="h-3.5 w-3.5" />
                <span>
                  Lv.{me.profile.level} · {me.profile.xpTotal} XP
                </span>
              </div>
            </>
          ) : null}

          {me?.mode === "authenticated" ? (
            <button
              type="button"
              onClick={async () => {
                await signOut();
                window.location.reload();
              }}
              className="flex items-center gap-1 rounded-lg border border-neutral-800 px-2.5 py-1.5 text-neutral-300 hover:bg-neutral-900"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{me.user?.name || "Sign out"}</span>
            </button>
          ) : (
            <Link
              href="/auth"
              className="flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-500"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign in</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
