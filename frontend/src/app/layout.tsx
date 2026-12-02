import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter, JetBrains_Mono, Noto_Sans_Devanagari } from "next/font/google";
import { AppShell } from "@/components/shell/AppShell";
import { ToastProvider } from "@/components/ui";
import { QueryProvider } from "@/lib/query-provider";
import { themeInitScript } from "@/lib/theme/theme";
import "@/styles/globals.css";

// Fonts are self-hosted by next/font at build time (Stage 02: no runtime request to Google).
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--nf-display",
  display: "swap",
});
const ui = Inter({ subsets: ["latin"], variable: "--nf-ui", display: "swap" });
const indic = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  variable: "--nf-indic",
  display: "swap",
});
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--nf-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "DubCrafty", template: "%s · DubCrafty" },
  description: "Video dubbing with lip sync, built on open-source models.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${display.variable} ${ui.variable} ${indic.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <QueryProvider>
          <ToastProvider>
            <AppShell>{children}</AppShell>
          </ToastProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
