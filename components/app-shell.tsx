"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Navbar, { type Tab } from "./navbar";
import InputScreen from "./input-screen";
import ResultView from "./result-view";
import Dashboard from "./dashboard";
import { analisisLowongan, type AnalisisInput } from "@/lib/api";
import { URUTAN_LANGKAH, type HasilAnalisis, type NamaLangkah, type StatusLangkah } from "@/lib/types";

export type Langkah = { nama: NamaLangkah; status: StatusLangkah; detail?: string };
const awal = (): Langkah[] => URUTAN_LANGKAH.map((nama) => ({ nama, status: "menunggu" }));

/** Cangkang aplikasi. `contoh` memuat hasil nyata yang tersimpan (cadangan demo). */
export default function AppShell({ tabAwal = "analisis", contoh = false }: { tabAwal?: Tab; contoh?: boolean }) {
  const [tab, setTab] = useState<Tab>(tabAwal);
  const [layar, setLayar] = useState<"input" | "proses" | "hasil">("input");
  const [langkah, setLangkah] = useState(awal);
  const [hasil, setHasil] = useState<HasilAnalisis | null>(null);
  const [teksAsli, setTeksAsli] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [tersimpan, setTersimpan] = useState(false);
  const runId = useRef(0);

  useEffect(() => {
    if (!contoh) return;
    fetch("/contoh-hasil.json", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<HasilAnalisis>) : Promise.reject()))
      .then((data) => {
        setHasil(data);
        setTersimpan(true);
        setLayar("hasil");
      })
      .catch(() => setError("Hasil contoh tersimpan tidak ditemukan."));
  }, [contoh]);

  const mulai = useCallback(async (input: AnalisisInput) => {
    const id = ++runId.current;
    setError(null);
    setTersimpan(false);
    setTeksAsli(input.tipe === "teks" ? input.teks : "");
    setLangkah(awal());
    setLayar("proses");
    try {
      const data = await analisisLowongan(input, (e) => {
        if (runId.current !== id) return;
        setLangkah((p) => p.map((l) => (l.nama === e.nama ? { ...l, status: e.status, detail: e.detail ?? l.detail } : l)));
      });
      if (runId.current !== id) return;
      setHasil(data);
      setLayar("hasil");
      window.scrollTo(0, 0);
    } catch (e) {
      if (runId.current !== id) return;
      setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
      setLayar("input");
    }
  }, []);

  function ulang() {
    runId.current++;
    setHasil(null);
    setTersimpan(false);
    setLayar("input");
    window.scrollTo(0, 0);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar tab={tab} onChange={setTab} />
      <main key={tab} className="fade-in flex-1">
        {tab === "dashboard" ? (
          <Dashboard />
        ) : (
          <>
            {error && (
              <p role="alert" className="mx-auto mt-4 max-w-[1120px] rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">
                Analisis gagal: {error}
              </p>
            )}
            {tersimpan && layar === "hasil" && (
              <p className="mx-auto mt-4 max-w-6xl rounded-lg bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 ring-1 ring-amber-200">
                Hasil tersimpan dari analisis sebelumnya untuk lowongan contoh (ilustrasi), bukan analisis langsung.
              </p>
            )}
            {layar !== "hasil" && <InputScreen onSubmit={mulai} busy={layar === "proses"} langkah={langkah} />}
            {layar === "hasil" && hasil && <ResultView hasil={hasil} teksAsli={teksAsli} onUlang={ulang} />}
          </>
        )}
      </main>
      <footer className="border-t border-[#E9E6DE] bg-white px-4 py-6 text-center text-sm text-[#64748B]">
        Prototipe SetaraKerja Agent. Agent ini menilai lowongan, bukan kandidat.
      </footer>
    </div>
  );
}
