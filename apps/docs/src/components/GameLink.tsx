"use client";

import { PracticeCta as Practice } from "@break-point/ui";
import { useSyncExternalStore, type ComponentProps } from "react";
import { gameBase } from "@/lib/game";

// The static export is shared by both hosts. The hostname is fixed for the
// lifetime of the document, so there are no changes to subscribe to.
const subscribe = () => () => {};
const browserBase = () => gameBase(window.location.hostname);
const staticBase = () => process.env.NEXT_PUBLIC_VERCEL === "1" ? "/open-play" : gameBase("");

function useGameBase() {
  return useSyncExternalStore(subscribe, browserBase, staticBase);
}

export function GameLink({ href = "", ...props }: ComponentProps<"a">) {
  return <a {...props} href={useGameBase() + href} />;
}

export function PracticeCta(props: ComponentProps<typeof Practice>) {
  const base = useGameBase();
  return <Practice {...props} gameBaseUrl={props.gameBaseUrl || base} />;
}
