import type { Metadata } from "next";
import { Caveat, Fraunces, Outfit } from "next/font/google";
import { AppShell } from "@/components/shell";
import { getCurrentUser } from "@/lib/auth";
import "./globals.css";

const sans = Outfit({ subsets: ["latin"], variable: "--font-sans" });
const display = Fraunces({ subsets: ["latin"], variable: "--font-display" });
const hand = Caveat({ subsets: ["latin"], variable: "--font-hand" });

export const metadata: Metadata = {
  title: "Northbridge Retail — Compliance self-attestation",
  description: "A fictional public demo of a compliance self-attestation portal.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${hand.variable}`}>
      <body>
        {user ? <AppShell user={user}>{children}</AppShell> : children}
      </body>
    </html>
  );
}
