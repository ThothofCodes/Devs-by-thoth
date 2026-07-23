import type { Metadata, Viewport } from "next";
import { Orbitron, Inter, JetBrains_Mono } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { Footer } from "@/components/footer";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["500", "700", "900"],
  variable: "--font-orbitron",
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
  title: "Thoth Of Codes — AI-Powered Full-Stack Innovator",
  description:
    "Devs by Thoth: full-stack systems and AI features, built with an agent I directed — not one that wrote itself.",
  // icon.png / apple-icon.png are picked up automatically from their file
  // conventions below in app/ — see the "favicon, icon, and apple-icon"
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
  themeColor: "#000b20",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${orbitron.variable} ${inter.variable} ${jetbrainsMono.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        {/* Prevent flash-of-wrong-theme: set the class before first paint */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
(function() {
  try {
    var t = localStorage.getItem('theme');
    var meta = document.querySelector('meta[name=theme-color]');
    var root = document.documentElement;
    if (t === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
      var c = localStorage.getItem('custom-light-colors');
      if (c) {
        var colors = JSON.parse(c);
        root.style.setProperty('--color-obsidian', colors.background);
        root.style.setProperty('--color-obsidian-raised', colors.raised);
        root.style.setProperty('--color-papyrus', colors.foreground);
        root.style.setProperty('--color-papyrus-dim', colors.dimText);
        if (meta) meta.setAttribute('content', colors.background);
      } else {
        if (meta) meta.setAttribute('content', '#E8F4FD');
      }
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
      if (meta) meta.setAttribute('content', '#000b20');
    }
  } catch(e) {}
})();`,
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col transition-colors duration-300">
        <ThemeProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
