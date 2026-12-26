import { DocsLayout } from "fumadocs-ui/layouts/docs";
import type { ReactNode } from "react";
import { source } from "@/lib/source";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsLayout
      tree={source.pageTree}
      nav={{
        title: "Break Point Codex",
      }}
      links={[
        {
          text: "Break Point Play",
          url: process.env.NEXT_PUBLIC_GAME_URL ?? "http://localhost:3001",
          external: true,
        },
      ]}
    >
      {children}
    </DocsLayout>
  );
}
