import { RootProvider } from "fumadocs-ui/provider/next";
import { StaticSearchDialog } from "@/components/StaticSearchDialog";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: {
    default: "Break Point — Engineering Codex",
    template: "%s | Break Point",
  },
  description: "Static MDX engineering lessons, diagrams, and interview banks paired with Break Point Play.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <RootProvider
          search={{
            SearchDialog: StaticSearchDialog,
          }}
        >
          {children}
        </RootProvider>
      </body>
    </html>
  );
}
