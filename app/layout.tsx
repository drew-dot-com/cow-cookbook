import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CoW Cookbook — Embed CoW Swap anywhere",
  description:
    "Copy-paste recipes for embedding CoW Swap into Next.js, Farcaster Frames, AI agents, Telegram, Safe, Discord, and x402 endpoints.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#fdf8ec] text-[#0c2842]">
        <header className="border-b border-[#0c2842]/10">
          <div className="mx-auto max-w-5xl px-6 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <span className="text-2xl">🐄</span>
              <span>CoW Cookbook</span>
            </Link>
            <nav className="flex items-center gap-5 text-sm">
              <Link href="/#recipes" className="hover:underline">
                Recipes
              </Link>
              <a
                href="https://github.com/cowprotocol/cow-sdk"
                className="hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                cow-sdk
              </a>
              <a
                href="https://docs.cow.fi"
                className="hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                docs.cow.fi
              </a>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-[#0c2842]/10 mt-16">
          <div className="mx-auto max-w-5xl px-6 py-6 text-sm text-[#0c2842]/70 flex flex-wrap items-center justify-between gap-3">
            <span>
              Unofficial. Built as a love letter to{" "}
              <a
                href="https://cow.fi"
                className="underline"
                target="_blank"
                rel="noreferrer"
              >
                CoW Protocol
              </a>
              .
            </span>
            <span>
              PRs welcome ·{" "}
              <a
                href="https://github.com/drew-dot-com/cow-cookbook"
                className="underline"
                target="_blank"
                rel="noreferrer"
              >
                source
              </a>
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
