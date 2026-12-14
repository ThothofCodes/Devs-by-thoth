import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { Footer } from "@/components/footer";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-mono-base",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Thoth Of Codes, The No. 1 Dev stop in the 254",
  description: "Devs by Thoth: full stack systems and AI integrations.",
  // icon.png / apple-icon.png are picked up automatically from their file
  // conventions below in app/, see the "favicon, icon, and apple-icon"
  // Next.js docs. Don't also declare them here; the two approaches
  // conflict and the file convention is the one that should win.
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Devs by Thoth",
  },
};

/* Default theme-color for SSR / first paint. The inline script and
 ThemeProvider update it client-side to match the active theme. */
export const viewport: Viewport = {
  themeColor: "#11151f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        {/* Prevent flash-of-wrong-theme: set the class before first paint */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
(function() {
 try {
 var root = document.documentElement;
 var meta = document.querySelector('meta[name=theme-color]');
 var stored = localStorage.getItem('theme');
 var light = stored === 'light' || (!stored && window.matchMedia('(prefers-color-scheme: light)').matches);
 var theme = light ? 'light' : 'dark';
 root.classList.add(theme);
 root.classList.remove(light ? 'dark' : 'light');
 var raw = localStorage.getItem('custom-colors-' + theme) || (theme === 'light' ? localStorage.getItem('custom-light-colors') : null);
 var bg = theme === 'light' ? '#e9edf3' : '#11151f';
 if (raw) {
 var c = JSON.parse(raw);
 root.style.setProperty('--color-obsidian', c.background);
 root.style.setProperty('--color-obsidian-raised', c.raised);
 root.style.setProperty('--color-papyrus', c.foreground);
 root.style.setProperty('--color-papyrus-dim', c.dimText);
 bg = c.background;
 }
 if (meta) meta.setAttribute('content', bg);
 } catch(e) {}
})();`,
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col transition-colors duration-300">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 opacity-[0.10] mix-blend-multiply brightness-0 dark:opacity-[0.10] dark:mix-blend-screen dark:brightness-100"
          style={{
            backgroundImage: "url('/logo-mark.png')",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "center",
            backgroundSize: "40vmin",
          }}
        />
        <ThemeProvider>
          <SiteHeader />
          <main className="relative z-10 flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
