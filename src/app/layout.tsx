import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "UNITEL INTELLIGENCE — Telecom Data Analytics",
  description:
    "Plataforma analítica de telecomunicações que transforma registos de comunicações Unitel em inteligência operacional, padrões de utilização e insights financeiros.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt" className={`${inter.variable} ${geistMono.variable}`}>
      <body className="min-h-screen bg-[#F7F8FC] text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
