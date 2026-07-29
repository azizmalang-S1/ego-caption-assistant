import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

import BackgroundEffects from "@/components/BackgroundEffects";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "PORMAN AI — EGO Vision Workspace",
  description:
    "PORMAN AI EGO Vision Workspace — Clip Export, Caption Builder, and Quality Control for AI Training Data",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-[color:var(--color-background)] antialiased">
        <BackgroundEffects />

        <div className="relative z-10 flex min-h-screen">
          <Sidebar />

          <div className="flex min-h-screen min-w-0 flex-1 flex-col">
            <Header />
            <div className="min-h-0 flex-1 bg-transparent">{children}</div>
          </div>
        </div>
      </body>
    </html>
  );
}
