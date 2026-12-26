"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Feather, BookOpen, Flame, LogOut, ArrowUpRight } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { docs } from "@/lib/world";
import type { UserDashboardState } from "@/lib/progress-service";
export function Navbar() {
  const path = usePathname();
  const [me, setMe] = useState<UserDashboardState>();
  useEffect(() => {
    let active = true;
    function refresh() {
      fetch("/api/me")
        .then((r) => r.json())
        .then((d) => {
          if (active) setMe(d);
        })
        .catch(() => {});
    }
    refresh();
    window.addEventListener("bp:refresh", refresh);
    return () => {
      active = false;
      window.removeEventListener("bp:refresh", refresh);
    };
  }, [path]);
  return (
    <header className="mast">
      <div>
        <Link href="/" className="brand">
          <Feather size={23} /> Break Point
        </Link>
        <nav>
          {[
            ["/", "World"],
            ["/adventure", "Adventure"],
            ["/games", "Battles"],
            ["/review", "Review"],
            ["/quests", "Journal"],
          ].map(([url, label]) => (
            <Link
              key={url}
              aria-current={
                (
                  url === "/"
                    ? path === "/" || path.startsWith("/journeys")
                    : path.startsWith(url)
                )
                  ? "page"
                  : undefined
              }
              href={url}
            >
              {label}
            </Link>
          ))}
          <a href={docs}>
            <BookOpen size={15} /> Library <ArrowUpRight size={13} />
          </a>
        </nav>
        <div className="account">
          {me?.mode === "authenticated" ? (
            <>
              <Flame size={16} />
              {me.profile.currentStreak}d · Lv {me.profile.level}
              <button
                title="Sign out"
                onClick={async () => {
                  await signOut();
                  window.location.assign("/");
                }}
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <Link href="/auth">Sign in ↗</Link>
          )}
        </div>
      </div>
    </header>
  );
}
