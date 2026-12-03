import type { Metadata } from "next";
import AppShell from "@/components/app-shell";

export const metadata: Metadata = { title: "Dashboard pengawas · SetaraKerja" };

export default function DashboardPage() {
  return <AppShell tabAwal="dashboard" />;
}
