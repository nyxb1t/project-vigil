import type { Metadata } from "next";
import "./globals.css";
import { NotificationProvider } from "@/context/NotificationContext";
import { AlertToastContainer } from "@/components/common/AlertToast";
import { OfficerHeader } from "@/components/common/OfficerHeader";

export const metadata: Metadata = {
  title: "VIGIL — Predictive Fraud-Flow Intelligence System",
  description: "Law enforcement decision-support and money-flow path visualization layer for cybercrime fund recovery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#070a10] text-slate-100 min-h-screen flex flex-col font-sans cyber-grid selection:bg-cyan-500/30 selection:text-cyan-200">
        <NotificationProvider>
          <OfficerHeader />
          <main className="flex-1 flex flex-col">{children}</main>
          <AlertToastContainer />
        </NotificationProvider>
      </body>
    </html>
  );
}
