import type { Metadata } from "next";
import { Dashboard } from "@/components/Dashboard";

export const metadata: Metadata = { title: "Dashboard pengawas · SetaraKerja" };

export default function DashboardPage() {
  return <Dashboard />;
}
