import type { Metadata } from "next";
import "./globals.css";
import { MainLayout } from "@/components/layout/MainLayout";
import { Toaster } from "sonner";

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
    <html lang="en">
      <body className="font-sans antialiased">
        <MainLayout>{children}</MainLayout>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
