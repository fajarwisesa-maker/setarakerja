import type { Metadata } from "next";
import Link from "next/link";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SetaraKerja Agent",
  description: "Agent AI yang menandai syarat lowongan yang menyingkirkan pelamar disabilitas dan menulis ulang lowongan agar inklusif.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${jakarta.variable} ${bricolage.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <header className="border-b border-line bg-paper">
          <nav className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
            <Link href="/" className="font-display text-lg font-extrabold tracking-tight text-ink">
              Setara<span className="text-indigo">Kerja</span>
            </Link>
            <div className="flex gap-4 text-sm font-semibold text-muted">
              <Link href="/" className="hover:text-ink">Analisis lowongan</Link>
              <Link href="/dashboard" className="hover:text-ink">Dashboard pengawas</Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-line px-4 py-4 text-center text-xs text-muted">
          Prototipe SetaraKerja Agent · Jakarta AI Connect 2026 · Agent ini menilai lowongan, bukan kandidat.
        </footer>
      </body>
    </html>
  );
}
