"use client";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { BatchFile, BatchLowongan } from "@/lib/types";
import { ambilDashboard } from "@/lib/api";
import { inisial, nadaSkor, warnaLogo } from "@/lib/ui";
import TemuanCard from "./temuan-card";
import { HeaderArt } from "./art";
import CountUp from "./count-up";
import { ChevronLeft, ChevronRight, ChevronUpDown, DocCheckIcon, SearchIcon, SortIcon, StarIcon, WarnIcon } from "./icons";

type Filter = "semua" | "kritis" | "perbaikan" | "inklusif";
const FILTERS: { id: Filter; label: string; dot?: string }[] = [
  { id: "semua", label: "Semua" },
  { id: "kritis", label: "Kritis", dot: "#E5484D" },
  { id: "perbaikan", label: "Perlu Perbaikan", dot: "#EBB43A" },
  { id: "inklusif", label: "Inklusif", dot: "#6BA43A" },
];
const COLS = "lg:grid-cols-[minmax(0,1fr)_17rem_8.5rem_8.5rem]";
const PER = 6;

const cocok = (skor: number, f: Filter) =>
  f === "semua" ? true : f === "kritis" ? skor < 50 : f === "perbaikan" ? skor >= 50 && skor < 80 : skor >= 80;
const ringNomor = (skor: number) =>
  skor >= 80 ? "bg-[#E8F5E2] text-[#3F7D1F] ring-[#CFE8C2]" : skor >= 50 ? "bg-[#FFF1D6] text-[#B7791F] ring-[#F7DFA8]" : "bg-[#FDE9E7] text-[#D6403F] ring-[#F8CFCB]";

/** Nomor halaman dengan elipsis: 1 2 3 … 9 */
function daftarHalaman(total: number, aktif: number): (number | "…")[] {
  if (total <= 6) return Array.from({ length: total }, (_, i) => i);
  const out: (number | "…")[] = [0];
  const start = Math.max(1, Math.min(aktif - 1, total - 4));
  const end = Math.min(total - 2, start + 2);
  if (start > 1) out.push("…");
  for (let i = start; i <= end; i++) out.push(i);
  if (end < total - 2) out.push("…");
  out.push(total - 1);
  return out;
}

export default function Dashboard() {
  // undefined = memuat, null = belum ada hasil batch
  const [data, setData] = useState<BatchFile | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("semua");
  const [q, setQ] = useState("");
  const [asc, setAsc] = useState(true);
  const [page, setPage] = useState(0);
  const [buka, setBuka] = useState<string | null>(null);

  useEffect(() => { ambilDashboard().then(setData).catch((e: Error) => setError(e.message)); }, []);

  const rows = useMemo(() => {
    if (!data) return [];
    const r = data.lowongan
      .filter((b) => cocok(b.skor, filter) && b.perusahaan.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => a.skor - b.skor);
    return asc ? r : r.reverse();
  }, [data, filter, q, asc]);

  if (error) return <p role="alert" className="mx-auto max-w-[1120px] px-4 py-12 text-red-700">{error}</p>;
  if (data === undefined) return <p className="py-24 text-center text-slate-600" aria-live="polite">Memuat data audit…</p>;
  if (data === null)
    return (
      <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6">
        <div className="card p-6">
          <h1 className="text-[1.75rem] font-extrabold">Belum ada hasil pemindaian lowongan</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#475569]">
            Dashboard menampilkan skor inklusif per lowongan dari pemindaian lowongan publik. Simpan lowongan di <code>evidence/postings.csv</code>, lalu jalankan <code>npm run batch</code> di folder aplikasi.
          </p>
        </div>
      </div>
    );

  const total = data.ringkasan.jumlah_lowongan;
  const tanggal = new Date(data.dibuat_pada).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  const stats = [
    { label: "Total lowongan diaudit", nilai: total, suffix: "", icon: <DocCheckIcon />, bg: "bg-[#DFF3EA] text-[#2F8A78]", card: "bg-white" },
    { label: "Rata-rata skor inklusif", nilai: data.ringkasan.rata_skor, suffix: "", icon: <StarIcon />, bg: "bg-[#FDEFD3] text-[#E39A1F]", card: "bg-white" },
    { label: "Memuat syarat berisiko tinggi/sedang", nilai: data.ringkasan.persen_bermasalah, suffix: "%", icon: <WarnIcon />, bg: "bg-[#FADDD8] text-[#E5484D]", card: "bg-gradient-to-br from-[#FFF4F2] to-white" },
  ];
  const pages = Math.max(1, Math.ceil(rows.length / PER));
  const hal = Math.min(page, pages - 1);
  const vis = rows.slice(hal * PER, hal * PER + PER);

  return (
    <div className="mx-auto w-full max-w-[1120px] space-y-5 px-4 py-6 sm:px-6 sm:py-8">
      <div className="relative">
        <div className="rise relative z-10 max-w-xl">
          <h1 className="text-[1.75rem] font-extrabold text-[#172C3A] sm:text-[2rem]">Dashboard pengawas</h1>
          <p className="mt-1.5 text-xs text-[#475569] sm:text-sm">Hasil pemindaian lowongan publik BUMN dan swasta, diurutkan dari skor terendah. Nama perusahaan disamarkan; temuan adalah hasil agent sebelum tinjauan.</p>
        </div>
        <HeaderArt />
      </div>

      <div className="relative z-10 grid gap-4 sm:grid-cols-3">
        {stats.map((s, i) => (
          <div key={s.label} style={{ "--d": `${120 + i * 110}ms` } as CSSProperties} className={`rise card hv p-5 ${s.card}`}>
            <div className="flex items-center gap-4">
              <span aria-hidden="true" className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${s.bg}`}>{s.icon}</span>
              <div className="min-w-0">
                <p className="text-[2rem] font-extrabold leading-none text-[#172C3A]"><CountUp to={s.nilai} suffix={s.suffix} delay={200 + i * 110} /></p>
                <p className="mt-1.5 text-xs text-[#475569] sm:text-[13px]">{s.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div role="group" aria-label="Filter status" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button key={f.id} aria-pressed={filter === f.id} onClick={() => { setFilter(f.id); setBuka(null); setPage(0); }}
                className={`inline-flex items-center rounded-full border px-5 py-2 text-[13px] font-semibold transition ${filter === f.id ? "border-[#116B5B] bg-[#116B5B] text-white shadow-sm" : "border-[#E9E6DE] bg-white text-[#172C3A] hover:bg-[#EAF6F1]"}`}>
                {f.label}
                {f.dot && <i aria-hidden="true" className="ml-2 inline-block h-2 w-2 rounded-full" style={{ background: f.dot }} />}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1 md:w-64 md:flex-none">
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#475569]" />
              <label htmlFor="cari" className="sr-only">Cari perusahaan</label>
              <input id="cari" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); setBuka(null); }} placeholder="Cari perusahaan..."
                className="w-full rounded-xl border border-[#E9E6DE] bg-white py-2.5 pl-10 pr-3 text-[13px] placeholder:text-[#64748B] focus:border-[#116B5B]" />
            </div>
            <button onClick={() => setAsc(!asc)} title="Balik urutan skor"
              aria-label={`Balik urutan skor (sekarang ${asc ? "terendah ke tertinggi" : "tertinggi ke terendah"})`}
              className="grid h-10 w-10 place-items-center rounded-xl border border-[#E9E6DE] bg-white text-[#172C3A] transition hover:bg-[#EAF6F1]"><SortIcon /></button>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className={`hidden gap-4 border-b border-[#E9E6DE] bg-[#FBF1EA] px-6 py-3 text-[11px] font-bold tracking-wide text-[#475569] lg:grid ${COLS}`}>
            <span>PERUSAHAAN &amp; POSISI</span>
            <button onClick={() => setAsc(!asc)} className="inline-flex items-center gap-1 justify-self-center text-[11px] font-bold tracking-wide" aria-label="Balik urutan skor">
              SKOR INKLUSIF <ChevronUpDown />
            </button>
            <span className="text-center">STATUS</span><span className="text-center">AKSI</span>
          </div>
          <ul className="divide-y divide-[#EFECE3]">
            {vis.length === 0 && <li className="p-8 text-center text-[#64748B]">Tidak ada lowongan yang cocok.</li>}
            {vis.map((b, i) => <Baris key={b.id} tanggal={tanggal} idx={i} b={b} no={hal * PER + i + 1} terbuka={buka === b.id} onToggle={() => setBuka(buka === b.id ? null : b.id)} />)}
          </ul>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 text-xs text-[#475569] sm:flex-row">
          <span>Menampilkan {rows.length ? hal * PER + 1 : 0}–{hal * PER + vis.length} dari {rows.length} lowongan (total audit {total})</span>
          <nav aria-label="Halaman" className="flex items-center gap-1.5">
            <button onClick={() => { setPage(Math.max(0, hal - 1)); setBuka(null); }} disabled={hal === 0} aria-label="Halaman sebelumnya"
              className="grid h-9 w-9 place-items-center rounded-lg border border-[#E9E6DE] bg-white transition hover:bg-[#EAF6F1] disabled:opacity-40"><ChevronLeft /></button>
            {daftarHalaman(pages, hal).map((p, i) => p === "…" ? (
              <span key={`e${i}`} aria-hidden="true" className="grid h-9 w-6 place-items-center text-sm text-[#64748B]">…</span>
            ) : (
              <button key={p} onClick={() => { setPage(p); setBuka(null); }} aria-label={`Halaman ${p + 1}`} aria-current={p === hal ? "page" : undefined}
                className={`h-9 w-9 rounded-lg border text-sm font-bold transition ${p === hal ? "border-[#116B5B] bg-[#116B5B] text-white" : "border-[#E9E6DE] bg-white hover:bg-[#EAF6F1]"}`}>{p + 1}</button>
            ))}
            <button onClick={() => { setPage(Math.min(pages - 1, hal + 1)); setBuka(null); }} disabled={hal >= pages - 1} aria-label="Halaman berikutnya"
              className="grid h-9 w-9 place-items-center rounded-lg border border-[#E9E6DE] bg-white transition hover:bg-[#EAF6F1] disabled:opacity-40"><ChevronRight /></button>
          </nav>
        </div>
      </section>
    </div>
  );
}

function Baris({ b, tanggal, no, idx, terbuka, onToggle }: { tanggal: string; b: BatchLowongan; no: number; idx: number; terbuka: boolean; onToggle: () => void }) {
  const n = nadaSkor(b.skor);
  const [terisi, setTerisi] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setTerisi(true));
    return () => cancelAnimationFrame(t);
  }, []);
  const jeda = 250 + idx * 90;
  return (
    <li style={{ "--d": `${jeda}ms` } as CSSProperties} className="rise px-4 py-3.5 transition-colors hover:bg-[#FCFAF5] sm:px-6">
      <div className={`flex flex-col gap-3 lg:grid lg:items-center lg:gap-4 ${COLS}`}>
        <div className="flex min-w-0 items-center gap-3.5">
          <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ring-1 ${ringNomor(b.skor)}`}>{no}</span>
          <span aria-hidden="true" className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sm font-extrabold ${warnaLogo(b.perusahaan)}`}>{inisial(b.perusahaan)}</span>
          <div className="min-w-0">
            <p className="break-words text-[14px] font-bold leading-tight text-[#172C3A]">{b.perusahaan}</p>
            <p className="mt-0.5 break-words text-xs text-[#475569]">{b.posisi} · {b.jenis}</p>
            <p className="text-[11px] text-[#64748B]">Diaudit: {tanggal}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex w-[5rem] shrink-0 items-baseline gap-0.5 leading-none">
            <span className={`text-[1.75rem] font-extrabold ${n.teks}`}><CountUp to={b.skor} delay={jeda} ms={800} /></span>
            <span className="text-[11px] text-[#64748B]">/100</span>
          </div>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EFECE3]" role="img" aria-label={`Skor ${b.skor} dari 100`}>
            <div className="h-full rounded-full transition-[width] duration-[900ms] ease-out" style={{ width: terisi ? `${b.skor}%` : "0%", transitionDelay: `${jeda}ms`, background: n.warna }} />
          </div>
        </div>
        <span className={`self-start whitespace-nowrap rounded-lg px-3.5 py-1.5 text-[11px] font-bold ring-1 lg:self-center lg:justify-self-center ${n.badge}`}>{n.label}</span>
        <button onClick={onToggle} aria-expanded={terbuka}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E9E6DE] bg-white px-3.5 py-2 text-[13px] font-bold text-[#172C3A] transition hover:border-[#116B5B] hover:bg-[#EAF6F1] lg:justify-self-center">
          Lihat detail <ChevronRight className={`transition-transform duration-300 ${terbuka ? "rotate-90" : ""}`} />
        </button>
      </div>
      {/* Panel detail membuka halus (grid 0fr -> 1fr) */}
      <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${terbuka ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden" inert={!terbuka}>
          <div className="mt-3 space-y-3 rounded-2xl bg-[#F5F2EA] p-3 sm:p-4">
            {b.url && <a href={b.url} target="_blank" rel="noreferrer" className="inline-block text-sm font-semibold text-indigo-700 underline">Buka sumber lowongan ↗</a>}
            {b.temuan.length ? b.temuan.map((t, i) => <TemuanCard key={i} t={t} />) : <p className="text-sm font-medium text-emerald-700">Tidak ada temuan berisiko.</p>}
          </div>
        </div>
      </div>
    </li>
  );
}
