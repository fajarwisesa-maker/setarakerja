import type { Metadata } from "next";
import AppShell from "@/components/app-shell";

export const metadata: Metadata = { title: "Contoh hasil · SetaraKerja" };

export default function ContohPage() {
  return <AppShell contoh />;
}
