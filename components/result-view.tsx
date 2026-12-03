"use client";
import { Fragment, useState } from "react";
import type { HasilAnalisis, PetaDisabilitas, Temuan } from "@/lib/types";
import { nadaSkor } from "@/lib/ui";
import ScoreRing from "./score-ring";
import TemuanCard from "./temuan-card";

const EMOJI: Record<string, string> = { netra: "👁", rungu: "👂", wicara: "🗣", daksa: "♿", intelektual: "🧠", mental: "💙" };
const STATUS: Record<PetaDisabilitas["status"], { label: string; badge: string; bar: string }> = {
  bisa: { label: "Bisa", badge: "bg-emerald-50 text-emerald-700 ring-emerald-200", bar: "bg-emerald-500" },
  bisa_akomodasi: { label: "Bisa dengan akomodasi", badge: "bg-sky-50 text-sky-700 ring-sky-200", bar: "bg-sky-500" },
  perlu_kaji: { label: "Perlu kajian", badge: "bg-amber-50 text-amber-800 ring-amber-200", bar: "bg-amber-500" },
};
const BIAYA: Record<"rendah" | "sedang" | "tinggi", string> = {
  rendah: "bg-emerald-50 text-emerald-700", sedang: "bg-amber-50 text-amber-800", tinggi: "bg-red-50 text-red-700",
};

/** Sorot frasa berisiko di dalam teks asli. */
function Sorot({ teks, temuan }: { teks: string; temuan: Temuan[] }) {
  const frasa = temuan.map((t) => t.kutipan).filter(Boolean);
  if (!frasa.length) return <>{teks}</>;
  const esc = frasa.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const bagian = teks.split(new RegExp(`(${esc.join("|")})`, "gi"));
  const kecil = frasa.map((f) => f.toLowerCase());
  return (
    <>
      {bagian.map((b, i) =>
        kecil.includes(b.toLowerCase()) ? <mark key={i} className="rounded bg-[#F3C5B0] px-1 text-[#172C3A]">{b}</mark> : <Fragment key={i}>{b}</Fragment>
      )}
    </>
  );
}

export default function ResultView({ hasil, teksAsli, onUlang }: { hasil: HasilAnalisis; teksAsli: string; onUlang: () => void }) {
  const [tersalin, setTersalin] = useState(false);
  const nada = nadaSkor(hasil.skor);

  async function salin() {
    try {
      await navigator.clipboard.writeText(hasil.versi_inklusif);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 2000);
    } catch {
      alert("Gagal menyalin. Blok teks lalu salin secara manual.");
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-8 sm:px-6 sm:py-12">
      <section className="card flex flex-col items-center gap-6 p-6 sm:flex-row sm:p-8">
        <ScoreRing skor={hasil.skor} />
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <span className={`inline-block rounded-full px-3 py-1 text-sm font-bold ring-1 ${nada.badge}`}>{nada.label}</span>
          <h2 className="dsp mt-3 break-words text-2xl font-extrabold sm:text-3xl">{hasil.lowongan.posisi}</h2>
          <p className="mt-1 break-words text-lg text-slate-700">{hasil.lowongan.perusahaan}</p>
          <p className="mt-3 text-sm text-slate-600">{hasil.temuan.length} temuan berisiko · dianalisis dalam {hasil.durasi_detik.toLocaleString("id-ID")} detik. Skor: 100 dikurangi 25 per risiko tinggi, 12 per risiko sedang, 5 per syarat yang perlu dikaji.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-4 sm:justify-start">
            {hasil.lowongan.sumber_url && (
              <a href={hasil.lowongan.sumber_url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-indigo-700 underline-offset-2 hover:underline">Buka sumber lowongan ↗</a>
            )}
            <button onClick={onUlang} className="text-sm font-semibold text-slate-700 hover:text-slate-900">↺ Analisis lowongan lain</button>
          </div>
        </div>
      </section>

      <section>
        <h3 className="dsp text-xl font-bold">Temuan risiko</h3>
        {hasil.temuan.length === 0 ? (
          <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700">Tidak ada syarat berisiko yang ditemukan.</p>
        ) : (
          <div className="mt-4 space-y-4">{hasil.temuan.map((t, i) => <TemuanCard key={i} t={t} />)}</div>
        )}
        {hasil.syarat_aman.length > 0 && (
          <div className="card mt-4 border-l-4 border-l-emerald-500 p-5">
            <p className="text-sm font-bold">Dinilai wajar untuk posisi ini</p>
            <ul className="mt-2 space-y-1.5 text-sm leading-relaxed">
              {hasil.syarat_aman.map((s, i) => (
                <li key={i}><b>“{s.kutipan}”</b> <span className="text-slate-600">— {s.alasan}</span></li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section>
        <h3 className="dsp text-xl font-bold">Peta ragam disabilitas</h3>
        {hasil.tugas_inti.length > 0 && <p className="mt-1 text-sm text-slate-600">Tugas inti: {hasil.tugas_inti.join(" · ")}</p>}
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {hasil.peta_disabilitas.map((p) => (
            <article key={p.ragam} className="card hv relative flex flex-col overflow-hidden p-5 pt-6">
              <span className={`absolute inset-x-0 top-0 h-1.5 ${STATUS[p.status].bar}`} />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold"><span aria-hidden="true">{EMOJI[p.ragam]}</span> {p.nama}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${STATUS[p.status].badge}`}>{STATUS[p.status].label}</span>
              </div>
              <div className="mt-3 flex-1 text-sm leading-relaxed text-slate-700">
                <p>{p.alasan}</p>
                {p.akomodasi.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-5">{p.akomodasi.map((a, i) => <li key={i}>{a}</li>)}</ul>
                )}
              </div>
              {p.biaya !== "-" && (
                <span className={`mt-4 inline-block self-start rounded-md px-2.5 py-1 text-xs font-semibold ${BIAYA[p.biaya]}`}>Estimasi biaya {p.biaya}</span>
              )}
            </article>
          ))}
        </div>
      </section>

      <section>
        <h3 className="dsp text-xl font-bold">Bandingkan teks asli dan versi inklusif</h3>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <article className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">Teks asli</span>
              <span className="text-xs text-slate-600">Frasa berisiko ditandai</span>
            </div>
            {teksAsli ? (
              <div className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed"><Sorot teks={teksAsli} temuan={hasil.temuan} /></div>
            ) : (
              <ul className="mt-3 space-y-2 text-sm leading-relaxed">
                {hasil.temuan.map((t, i) => <li key={i}><mark className="rounded bg-[#F3C5B0] px-1 text-[#172C3A]">{t.kutipan}</mark></li>)}
                {!hasil.temuan.length && <li className="text-slate-600">Tidak ada frasa berisiko.</li>}
              </ul>
            )}
          </article>
          <article className="card p-5 ring-2 ring-[#C7F36B]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-[#C7F36B] px-3 py-1 text-xs font-bold text-[#172C3A]">Versi inklusif</span>
              <button onClick={salin} className={`rounded-lg px-3 py-1.5 text-xs font-bold text-white transition ${tersalin ? "bg-emerald-700" : "bg-indigo-600 hover:bg-indigo-700"}`}>
                {tersalin ? "✓ Tersalin!" : "Salin Teks"}
              </button>
            </div>
            <div className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed">{hasil.versi_inklusif}</div>
          </article>
        </div>
      </section>
    </div>
  );
}
