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
 description:
 "Devs by Thoth: full stack systems and AI integrations.",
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
 themeColor: "#141824",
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
         if (meta) meta.setAttribute('content', '#e8ecf4');
 }
 } else {
 root.classList.add('dark');
 root.classList.remove('light');
 if (meta) meta.setAttribute('content', '#141824');
 }
 } catch(e) {}
})();`,
 }}
 />
 </head>
 <body className="flex min-h-screen flex-col transition-colors duration-300">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 opacity-[0.12] mix-blend-soft-light dark:opacity-[0.10] dark:mix-blend-screen"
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
