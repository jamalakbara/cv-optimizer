import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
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
  title: "CV Optimizer AI - Beat the ATS and Land More Interviews",
  description: "AI-powered resume optimization for software engineers. Get instant ATS scoring, gap analysis, and bullet point enhancements to land more interviews.",
  keywords: ["resume optimizer", "ATS", "job search", "CV", "software engineer", "AI"],
  openGraph: {
    title: "CV Optimizer AI",
    description: "Beat the ATS and land more interviews with AI-powered resume optimization.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
