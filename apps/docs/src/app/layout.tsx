import "@fontsource-variable/inter/index.css";
import { Library } from "@/components/Library";
import manifest from "@break-point/content-sdk/manifest";
import { RootProvider } from "fumadocs-ui/provider/next";
import { StaticSearchDialog } from "@/components/StaticSearchDialog";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: {
    default: "Break Point — Engineering Codex",
    template: "%s | Break Point",
  },
  description:
    "Static MDX engineering lessons, diagrams, and interview banks paired with Break Point Play.",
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
          <Library
            topics={[
              ...manifest.topics,
              { id: "sources", title: "Sources", docsUrl: "", lessonCount: 0 },
            ]}
          >
            {children}
          </Library>
        </RootProvider>
      </body>
    </html>
  );
}
