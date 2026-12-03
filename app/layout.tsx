import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";

const dmsans = DM_Sans({ subsets: ["latin"], variable: "--font-dmsans" });

export const metadata: Metadata = {
  title: "SetaraKerja Agent",
  description: "Audit lowongan kerja agar terbuka bagi penyandang disabilitas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={dmsans.variable}>
      <body>{children}</body>
    </html>
  );
}
