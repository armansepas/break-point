"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Feather, BookOpen, Flame, LogOut, ArrowUpRight } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { docs } from "@/lib/world";
import type { UserDashboardState } from "@/lib/progress-service";
import { createContext, useContext } from "react";
import { GameFrame } from "./GameFrame";
import { modeFor } from "./Modes";
export const Player = createContext<string | undefined>(undefined);
export const Profile = createContext<UserDashboardState | null | undefined>(
  undefined,
);
export function ReturnLink({ except }: { except?: string } = {}) {
  const owner = useContext(Player);
  const [last, setLast] = useState("");
  useEffect(() => {
    try {
      setLast(owner ? localStorage.getItem(owner + ":last") || "" : "");
    } catch {}
  }, [owner]);
  const mode = modeFor(last.split("?")[0]);
  if (
    (except && last.split("?")[0] === except.split("?")[0]) ||
    !mode ||
    !/^\/[a-z0-9_/-]+(\?.*)?$/i.test(last)
  )
    return null;
  return (
    <a className="gold return-link" href={last}>
      Return to {mode.name} →
    </a>
  );
}
export function Navbar({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [failed, fail] = useState(false);
  const [me, setMe] = useState<UserDashboardState>();
  useEffect(() => {
    let active = true;
    function refresh() {
      fetch("/api/me")
        .then((r) => {
          if (!r.ok) throw Error();
          return r.json();
        })
        .then((d) => {
          if (active) {
            setMe(d);
            fail(false);
          }
        })
        .catch(() => {
          if (active) fail(true);
        });
    }
    refresh();
    window.addEventListener("bp:refresh", refresh);
    return () => {
      active = false;
      window.removeEventListener("bp:refresh", refresh);
    };
  }, [path]);
  const owner = failed
    ? undefined
    : me?.mode === "guest"
      ? "bp:play:guest"
      : me?.user
        ? "bp:play:user:" + me.user.id
        : undefined;
  const mode = modeFor(path);
  useEffect(() => {
    if (owner && mode)
      try {
        localStorage.setItem(
          owner + ":last",
          path + (path === "/world" ? "" : location.search),
        );
      } catch {}
  }, [path, mode, owner]);
  return (
    <Profile.Provider value={failed ? null : me}>
      <Player.Provider value={owner}>
        <header className="mast">
          <div>
            <Link prefetch={false} href="/" className="brand">
              <Feather size={23} /> Break Point
            </Link>
            <nav>
              {[
                ["/play", "All games"],
                ["/", "Home"],


                ["/progress", "Progress"],
                ["/quests", "Journal"],
              ].map(([url, label]) => (
                <Link
                  prefetch={false}
                  key={url}
                  aria-current={
                    (
                      url === "/"
                        ? path === "/" || path.startsWith("/journeys")
                        : path.startsWith(url) || (url === "/play" && !!mode)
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
              {failed ? (
                <a href="">Retry load</a>
              ) : me?.mode === "authenticated" ? (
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
                <Link prefetch={false} href="/auth">
                  Sign in ↗
                </Link>
              )}
            </div>
          </div>
        </header>
        {mode ? <GameFrame key={path} mode={mode}>{children}</GameFrame> : children}
      </Player.Provider>
    </Profile.Provider>
  );
}
