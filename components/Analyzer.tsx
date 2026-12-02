"use client";

import { useRef, useState } from "react";
import type { AgentEvent, HasilAnalisis, NamaLangkah, StatusLangkah } from "@/lib/types";
import { URUTAN_LANGKAH } from "@/lib/types";
import { HasilView } from "./HasilView";

type Mode = "teks" | "url" | "poster";

const LABEL_LANGKAH: Record<NamaLangkah, string> = {
  baca: "Baca lowongan",
  tandai: "Tandai syarat berisiko",
  petakan: "Petakan ragam disabilitas",
  akomodasi: "Cari akomodasi",
  tulis_ulang: "Tulis ulang inklusif",
};

const CONTOH_LOWONGAN = `[CONTOH ILUSTRASI, bukan lowongan nyata]
PT Contoh Nusantara (Persero) membuka lowongan:
Staf Administrasi Keuangan

Tanggung jawab:
- Menginput transaksi harian ke sistem akuntansi
- Menyusun laporan keuangan bulanan
- Merekonsiliasi rekening bank
- Mengarsipkan dokumen keuangan

Persyaratan:
- Pendidikan minimal D3 Akuntansi
- Menguasai Microsoft Excel
- Sehat jasmani dan rohani
- Tidak buta warna
- Berpenampilan menarik
- Tinggi badan minimal 160 cm
- Bersedia ditempatkan di Jakarta

Kirim lamaran melalui portal karier perusahaan paling lambat 31 Desember 2026.`;

const LANGKAH_AWAL = Object.fromEntries(URUTAN_LANGKAH.map((n) => [n, "menunggu"])) as Record<NamaLangkah, StatusLangkah>;

export function Analyzer() {
  const [mode, setMode] = useState<Mode>("teks");
  const [teks, setTeks] = useState("");
  const [url, setUrl] = useState("");
  const [poster, setPoster] = useState<{ media_type: string; data: string; preview: string; nama: string } | null>(null);
  const [langkah, setLangkah] = useState(LANGKAH_AWAL);
  const [detail, setDetail] = useState<Partial<Record<NamaLangkah, string>>>({});
  const [hasil, setHasil] = useState<HasilAnalisis | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [inputGalat, setInputGalat] = useState<string | null>(null);
  const [berjalan, setBerjalan] = useState(false);
  const hasilRef = useRef<HTMLDivElement>(null);

  function pilihPoster(file: File | undefined) {
    setInputGalat(null);
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setInputGalat("Format gambar harus JPG, PNG, WEBP, atau GIF.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setInputGalat("Ukuran gambar maksimal 5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      setPoster({ media_type: file.type, data: dataUrl.split(",")[1] ?? "", preview: dataUrl, nama: file.name });
    };
    reader.readAsDataURL(file);
  }

  function buatBody(): object | null {
    if (mode === "teks") {
      if (teks.trim().length < 30) {
        setInputGalat("Tempel teks lowongan lengkap (minimal 30 karakter).");
        return null;
      }
      return { jenis: "teks", teks };
    }
    if (mode === "url") {
      if (!/^https?:\/\//i.test(url.trim())) {
        setInputGalat("Masukkan URL yang diawali http:// atau https://");
        return null;
      }
      return { jenis: "url", url: url.trim() };
    }
    if (!poster) {
      setInputGalat("Pilih gambar poster lowongan terlebih dahulu.");
      return null;
    }
    return { jenis: "poster", media_type: poster.media_type, data: poster.data };
  }

  async function analisis() {
    setInputGalat(null);
    const body = buatBody();
    if (!body) return;
    setBerjalan(true);
    setGalat(null);
    setHasil(null);
    setLangkah(LANGKAH_AWAL);
    setDetail({});
    try {
      const res = await fetch("/api/analisis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => null);
        throw new Error(j?.pesan ?? `Server membalas status ${res.status}.`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const baris = buffer.split("\n");
        buffer = baris.pop() ?? "";
        for (const b of baris) {
          if (!b.trim()) continue;
          const e = JSON.parse(b) as AgentEvent;
          if (e.type === "langkah") {
            setLangkah((prev) => ({ ...prev, [e.nama]: e.status }));
            if (e.detail) setDetail((prev) => ({ ...prev, [e.nama]: e.detail }));
          } else if (e.type === "hasil") {
            setHasil(e.data);
            requestAnimationFrame(() => hasilRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
          } else if (e.type === "galat") {
            setGalat(e.pesan);
            setLangkah((prev) => {
              const next = { ...prev };
              for (const n of URUTAN_LANGKAH) if (next[n] === "berjalan") next[n] = "gagal";
              return next;
            });
          }
        }
      }
    } catch (err) {
      setGalat(err instanceof Error ? err.message : "Koneksi ke server terputus.");
    } finally {
      setBerjalan(false);
    }
  }

  const tampilLangkah = berjalan || hasil || galat;

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-indigo">Analisis lowongan</p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Apakah lowongan ini terbuka untuk penyandang disabilitas?
        </h1>
        <p className="max-w-2xl text-muted">
          Tempel teks lowongan, tautan halaman, atau poster. Agent menandai syarat yang berisiko menyingkirkan pelamar
          disabilitas, memetakan tugas ke ragam disabilitas, lalu menulis versi yang inklusif.
        </p>
      </section>

      <section className="rounded-2xl border border-line bg-paper p-4 sm:p-6">
        <div role="tablist" aria-label="Jenis input" className="mb-4 flex flex-wrap gap-2">
          {(
            [
              ["teks", "Tempel teks"],
              ["url", "Tautan URL"],
              ["poster", "Poster gambar"],
            ] as [Mode, string][]
          ).map(([m, label]) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              onClick={() => {
                setMode(m);
                setInputGalat(null);
              }}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                mode === m ? "bg-indigo text-on-indigo" : "bg-indigo-soft text-ink hover:bg-line"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === "teks" && (
          <div className="flex flex-col gap-2">
            <label htmlFor="teks-lowongan" className="text-sm font-semibold">Teks lowongan</label>
            <textarea
              id="teks-lowongan"
              value={teks}
              onChange={(e) => {
                setTeks(e.target.value);
                setInputGalat(null);
              }}
              rows={12}
              placeholder="Tempel seluruh teks lowongan di sini, termasuk tanggung jawab dan persyaratan."
              className="w-full rounded-xl border border-line bg-bg p-3 font-mono text-sm leading-relaxed"
            />
            <button
              type="button"
              onClick={() => {
                setTeks(CONTOH_LOWONGAN);
                setInputGalat(null);
              }}
              className="self-start text-sm font-semibold text-indigo underline-offset-4 hover:underline"
            >
              Isi dengan contoh lowongan (ilustrasi)
            </button>
          </div>
        )}

        {mode === "url" && (
          <div className="flex flex-col gap-2">
            <label htmlFor="url-lowongan" className="text-sm font-semibold">URL halaman lowongan</label>
            <input
              id="url-lowongan"
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setInputGalat(null);
              }}
              placeholder="https://karier.perusahaan.co.id/lowongan/staf-administrasi"
              className="w-full rounded-xl border border-line bg-bg p-3 text-sm"
            />
            <p className="text-xs text-muted">Beberapa situs memuat lowongan dengan JavaScript. Jika gagal, salin teksnya ke tab Tempel teks.</p>
          </div>
        )}

        {mode === "poster" && (
          <div className="flex flex-col gap-3">
            <label htmlFor="poster-lowongan" className="text-sm font-semibold">Gambar poster lowongan (JPG, PNG, WEBP, maks 5 MB)</label>
            <input
              id="poster-lowongan"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(e) => pilihPoster(e.target.files?.[0])}
              className="text-sm file:mr-3 file:rounded-full file:border-0 file:bg-indigo-soft file:px-4 file:py-1.5 file:font-semibold file:text-ink"
            />
            {poster && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={poster.preview} alt={`Pratinjau ${poster.nama}`} className="max-h-72 w-auto self-start rounded-xl border border-line" />
            )}
          </div>
        )}

        {inputGalat && <p className="mt-3 text-sm font-semibold text-flag">{inputGalat}</p>}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={analisis}
            disabled={berjalan}
            className="rounded-xl bg-indigo px-5 py-2.5 font-semibold text-on-indigo transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
          >
            {berjalan ? "Agent sedang bekerja…" : "Analisis lowongan"}
          </button>
          <span className="text-xs text-muted">Biasanya 20–60 detik.</span>
        </div>
      </section>

      {tampilLangkah && (
        <section aria-label="Langkah agent" className="rounded-2xl border border-line bg-paper p-4 sm:p-6">
          <ol className="grid gap-3 sm:grid-cols-5">
            {URUTAN_LANGKAH.map((n, i) => {
              const s = langkah[n];
              return (
                <li key={n} className="flex items-start gap-3 sm:flex-col sm:gap-2">
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
                      s === "selesai"
                        ? "bg-sage text-on-indigo"
                        : s === "berjalan"
                          ? "bg-kunyit text-on-indigo pulse-dot"
                          : s === "gagal"
                            ? "bg-flag text-on-indigo"
                            : "bg-indigo-soft text-muted"
                    }`}
                    aria-hidden="true"
                  >
                    {s === "selesai" ? "✓" : s === "gagal" ? "!" : i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{LABEL_LANGKAH[n]}</p>
                    <p className="text-xs text-muted">
                      {s === "berjalan" ? "Sedang berjalan…" : s === "selesai" ? (detail[n] ?? "Selesai") : s === "gagal" ? "Gagal" : "Menunggu"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
          {galat && <p className="mt-4 rounded-xl bg-flag-soft p-3 text-sm font-semibold text-flag">{galat}</p>}
        </section>
      )}

      <div ref={hasilRef}>{hasil && <HasilView hasil={hasil} />}</div>
    </div>
  );
}
