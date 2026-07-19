import type { Metadata, Viewport } from "next";
import { Orbitron, Inter, JetBrains_Mono } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { Footer } from "@/components/footer";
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
      className={`${orbitron.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
