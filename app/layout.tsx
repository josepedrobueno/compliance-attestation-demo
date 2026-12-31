import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AppShell } from "@/components/shell";
import { getCurrentUser } from "@/lib/auth";
import { shareMetadata } from "@/lib/share";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = shareMetadata();

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="en" className={inter.variable}>
      <body>
        {user ? <AppShell user={user}>{children}</AppShell> : children}
      </body>
    </html>
  );
}
