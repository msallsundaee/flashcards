import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "next-themes";
import { Mark } from "@/components/ui/logo";
import Offline from "@/components/ui/offline";
import "./globals.css";
import "@/components/ui/splash.css";

export const metadata: Metadata = {
  title: "flashcardx",
  description: "Study your reviewer decks with spaced repetition.",
  // Added to a phone's home screen, it opens full screen like an app.
  manifest: "/manifest.webmanifest",
  icons: { icon: "/logo.svg", apple: "/apple-icon.png" },
  appleWebApp: { title: "flashcardx", statusBarStyle: "black-translucent" },
};

// Before the app starts, the browser bar follows the device; app.tsx then matches it to the theme showing.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#111113" },
  ],
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // next-themes sets data-theme on <html> before React hydrates, hence suppressHydrationWarning.
    <html lang="en" suppressHydrationWarning>
      <body>
        {/* The opening screen: in the static HTML so it paints before any script; it leaves when app.tsx sets data-ready on <html>. */}
        <div className="splash" aria-hidden="true">
          <div className="splash-stage">
            <div className="splash-mark">
              <Mark />
            </div>
            <p className="splash-name">
              {Array.from("flashcardx", (letter, i) => (
                <span key={i} style={{ "--i": i } as React.CSSProperties}>
                  {letter}
                </span>
              ))}
            </p>
            <div className="splash-line">
              <i />
            </div>
          </div>
        </div>
        <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem disableTransitionOnChange>
          {/* Own stacking context, so Base UI's portaled pop-ups always sit above the page. */}
          <div className="root">{children}</div>
        </ThemeProvider>
        <Offline />
      </body>
    </html>
  );
}
