"use client";

import { useRef, useState } from "react";
import type { HasilAnalisis, PetaDisabilitas, Temuan } from "@/lib/types";

const TINGKAT_LABEL: Record<Temuan["tingkat"], string> = {
  tinggi: "Risiko tinggi",
  sedang: "Risiko sedang",
  perlu_kaji: "Perlu dikaji",
};
const TINGKAT_GAYA: Record<Temuan["tingkat"], string> = {
  tinggi: "bg-flag-soft text-flag border-flag",
  sedang: "bg-kunyit-soft text-kunyit border-kunyit",
  perlu_kaji: "bg-indigo-soft text-indigo border-indigo",
};
const STATUS_LABEL: Record<PetaDisabilitas["status"], string> = {
  bisa: "Bisa",
  bisa_akomodasi: "Bisa dengan akomodasi",
  perlu_kaji: "Perlu dikaji",
};
const STATUS_GAYA: Record<PetaDisabilitas["status"], string> = {
  bisa: "bg-sage-soft text-sage",
  bisa_akomodasi: "bg-kunyit-soft text-kunyit",
  perlu_kaji: "bg-indigo-soft text-indigo",
};

export function warnaSkor(skor: number): string {
  if (skor >= 80) return "text-sage";
  if (skor >= 50) return "text-kunyit";
  return "text-flag";
}

export function HasilView({ hasil }: { hasil: HasilAnalisis }) {
  const [salin, setSalin] = useState<"idle" | "ok" | "manual">("idle");
  const preRef = useRef<HTMLPreElement>(null);

  async function salinTeks() {
    try {
      await navigator.clipboard.writeText(hasil.versi_inklusif);
      setSalin("ok");
    } catch {
      const el = preRef.current;
      if (el) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      setSalin("manual");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Ringkasan */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-paper p-5 sm:p-6">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-indigo">Hasil analisis</p>
          <h2 className="font-display text-2xl font-bold">{hasil.lowongan.posisi}</h2>
          <p className="text-muted">{hasil.lowongan.perusahaan}</p>
          {hasil.lowongan.sumber_url && (
            <a href={hasil.lowongan.sumber_url} target="_blank" rel="noreferrer" className="break-all text-xs text-indigo underline">
              {hasil.lowongan.sumber_url}
            </a>
          )}
        </div>
        <div className="text-right">
          <p className={`font-display text-5xl font-extrabold tabular-nums ${warnaSkor(hasil.skor)}`}>
            {hasil.skor}
            <span className="text-xl text-muted">/100</span>
          </p>
          <p className="text-xs text-muted">Skor inklusif · dianalisis dalam {hasil.durasi_detik.toLocaleString("id-ID")} detik</p>
        </div>
      </section>

      {/* Temuan */}
      <section className="flex flex-col gap-3">
        <h3 className="font-display text-xl font-bold">
          Syarat berisiko <span className="text-muted">({hasil.temuan.length})</span>
        </h3>
        {hasil.temuan.length === 0 && (
          <p className="rounded-xl bg-sage-soft p-4 text-sm text-sage">Tidak ada syarat yang berisiko menyingkirkan pelamar disabilitas.</p>
        )}
        <ul className="flex flex-col gap-3">
          {hasil.temuan.map((t, i) => (
            <li key={i} className={`rounded-xl border-l-4 bg-paper p-4 ${TINGKAT_GAYA[t.tingkat].split(" ").find((c) => c.startsWith("border-"))}`}>
              <div className="flex flex-wrap items-center gap-2">
                <code className="rounded-md bg-bg px-2 py-0.5 font-mono text-sm">“{t.kutipan}”</code>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${TINGKAT_GAYA[t.tingkat]}`}>{TINGKAT_LABEL[t.tingkat]}</span>
                <span className="text-xs text-muted">{t.sumber === "leksikon" ? "dari leksikon" : "dari penalaran AI"}</span>
              </div>
              <p className="mt-2 text-sm">{t.alasan}</p>
              <p className="mt-1 text-sm">
                <span className="font-semibold">Saran: </span>
                {t.saran}
              </p>
              {t.dasar_hukum && (
                <p className="mt-2 text-xs text-muted">
                  Dasar: {t.dasar_hukum}
                  {t.dasar_hukum_perlu_verifikasi && <span className="ml-1 rounded bg-kunyit-soft px-1.5 py-0.5 text-kunyit">pasal perlu diverifikasi</span>}
                </p>
              )}
            </li>
          ))}
        </ul>
        {hasil.syarat_aman.length > 0 && (
          <div className="rounded-xl border border-line bg-paper p-4">
            <p className="text-sm font-semibold">Dinilai wajar untuk posisi ini</p>
            <ul className="mt-2 flex flex-col gap-1.5 text-sm">
              {hasil.syarat_aman.map((s, i) => (
                <li key={i}>
                  <code className="font-mono">“{s.kutipan}”</code> <span className="text-muted">— {s.alasan}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Peta disabilitas */}
      <section className="flex flex-col gap-3">
        <h3 className="font-display text-xl font-bold">Peta tugas × ragam disabilitas</h3>
        {hasil.tugas_inti.length > 0 && (
          <p className="text-sm text-muted">Tugas inti: {hasil.tugas_inti.join(" · ")}</p>
        )}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {hasil.peta_disabilitas.map((p) => (
            <div key={p.ragam} className="flex flex-col gap-2 rounded-xl border border-line bg-paper p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{p.nama}</p>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_GAYA[p.status]}`}>{STATUS_LABEL[p.status]}</span>
              </div>
              <p className="text-sm text-muted">{p.alasan}</p>
              {p.akomodasi.length > 0 && (
                <ul className="list-disc pl-5 text-sm">
                  {p.akomodasi.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              )}
              {p.biaya !== "-" && <p className="text-xs text-muted">Perkiraan biaya akomodasi: {p.biaya}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* Versi inklusif */}
      <section className="flex flex-col gap-3 rounded-2xl border border-line bg-paper p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-xl font-bold">Lowongan versi inklusif</h3>
          <button type="button" onClick={salinTeks} className="rounded-xl bg-indigo px-4 py-2 text-sm font-semibold text-on-indigo hover:opacity-90">
            {salin === "ok" ? "Tersalin" : "Salin teks"}
          </button>
        </div>
        {salin === "manual" && <p className="text-xs text-muted">Teks sudah dipilih. Tekan Ctrl+C untuk menyalin.</p>}
        <pre ref={preRef} className="whitespace-pre-wrap break-words rounded-xl bg-bg p-4 font-sans text-sm leading-relaxed">
          {hasil.versi_inklusif}
        </pre>
      </section>

      <p className="text-xs text-muted">
        Agent menilai teks lowongan, bukan kandidat. Keputusan rekrutmen tetap di tangan manusia. Skor: 100 dikurangi 25 per
        risiko tinggi, 12 per risiko sedang, 5 per syarat yang perlu dikaji.
      </p>
    </div>
  );
}
