import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { MainLayout } from "@/components/layout/MainLayout";
import { Toaster } from "sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FreelanceFlow – Freelance Project & Client Management Platform",
  description:
    "A modern SaaS platform for freelancers to manage clients, track projects, deliverables, milestones, and payments with ease.",
  icons: {
    icon: "/logo/5.png",
    shortcut: "/logo/5.png",
    apple: "/logo/5.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className={`${inter.className} font-sans antialiased`}>
        <MainLayout>{children}</MainLayout>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
