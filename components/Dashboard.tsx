"use client";

import { useEffect, useMemo, useState } from "react";
import type { BatchFile, BatchLowongan } from "@/lib/types";
import { warnaSkor } from "./HasilView";

interface Perusahaan {
  nama: string;
  jenis: string;
  lowongan: BatchLowongan[];
  rataSkor: number;
  temuanTinggi: number;
}

export function Dashboard() {
  const [data, setData] = useState<BatchFile | null>(null);
  const [status, setStatus] = useState<"muat" | "kosong" | "ok">("muat");
  const [jenis, setJenis] = useState<string>("semua");
  const [buka, setBuka] = useState<string | null>(null);

  useEffect(() => {
    fetch("/hasil-batch.json", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<BatchFile>) : null))
      .then((d) => {
        if (d && d.lowongan?.length) {
          setData(d);
          setStatus("ok");
        } else setStatus("kosong");
      })
      .catch(() => setStatus("kosong"));
  }, []);

  const perusahaan = useMemo<Perusahaan[]>(() => {
    if (!data) return [];
    const map = new Map<string, BatchLowongan[]>();
    for (const l of data.lowongan) {
      if (jenis !== "semua" && l.jenis.toLowerCase() !== jenis) continue;
      map.set(l.perusahaan, [...(map.get(l.perusahaan) ?? []), l]);
    }
    return [...map.entries()]
      .map(([nama, ls]) => ({
        nama,
        jenis: ls[0].jenis,
        lowongan: ls,
        rataSkor: Math.round(ls.reduce((s, l) => s + l.skor, 0) / ls.length),
        temuanTinggi: ls.reduce((s, l) => s + l.temuan.filter((t) => t.tingkat === "tinggi").length, 0),
      }))
      .sort((a, b) => a.rataSkor - b.rataSkor);
  }, [data, jenis]);

  if (status === "muat") return <p className="text-muted">Memuat data batch…</p>;

  if (status === "kosong" || !data) {
    return (
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-paper p-6">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-indigo">Dashboard pengawas</p>
        <h1 className="font-display text-2xl font-bold">Belum ada hasil pemindaian lowongan</h1>
        <p className="max-w-2xl text-muted">
          Dashboard ini menampilkan skor inklusif per perusahaan dari pemindaian lowongan publik. Untuk mengisinya, simpan
          lowongan di <code className="font-mono">evidence/postings.csv</code> lalu jalankan{" "}
          <code className="font-mono">npm run batch</code> di folder aplikasi.
        </p>
      </div>
    );
  }

  const r = data.ringkasan;
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-indigo">Dashboard pengawas</p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Skor inklusif lowongan per perusahaan</h1>
        <p className="text-sm text-muted">
          Dari {r.jumlah_lowongan} lowongan publik yang dipindai · diperbarui {new Date(data.dibuat_pada).toLocaleString("id-ID")}
        </p>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-paper p-5">
          <p className="font-display text-4xl font-extrabold tabular-nums text-flag">{r.persen_bermasalah.toLocaleString("id-ID")}%</p>
          <p className="text-sm text-muted">
            lowongan memuat syarat berisiko tinggi/sedang ({r.jumlah_bermasalah} dari {r.jumlah_lowongan})
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-paper p-5">
          <p className={`font-display text-4xl font-extrabold tabular-nums ${warnaSkor(r.rata_skor)}`}>{r.rata_skor}</p>
          <p className="text-sm text-muted">rata-rata skor inklusif (0–100)</p>
        </div>
        <div className="rounded-2xl border border-line bg-paper p-5">
          <p className="font-display text-4xl font-extrabold tabular-nums text-indigo">{r.rata_durasi_detik.toLocaleString("id-ID")} dtk</p>
          <p className="text-sm text-muted">rata-rata waktu analisis per lowongan</p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold">Perusahaan, skor terendah dulu</h2>
            <div className="flex gap-2" role="group" aria-label="Filter jenis">
              {["semua", "bumn", "swasta"].map((j) => (
                <button
                  key={j}
                  onClick={() => setJenis(j)}
                  aria-pressed={jenis === j}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${jenis === j ? "bg-indigo text-on-indigo" : "bg-indigo-soft text-ink"}`}
                >
                  {j === "semua" ? "Semua" : j === "bumn" ? "BUMN" : "Swasta"}
                </button>
              ))}
            </div>
          </div>
          <ul className="flex flex-col gap-2">
            {perusahaan.map((p) => (
              <li key={p.nama} className="rounded-xl border border-line bg-paper">
                <button
                  className="flex w-full items-center gap-4 p-4 text-left"
                  onClick={() => setBuka(buka === p.nama ? null : p.nama)}
                  aria-expanded={buka === p.nama}
                >
                  <span className={`w-14 shrink-0 font-display text-2xl font-extrabold tabular-nums ${warnaSkor(p.rataSkor)}`}>{p.rataSkor}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{p.nama}</span>
                    <span className="text-xs text-muted">
                      {p.jenis} · {p.lowongan.length} lowongan · {p.temuanTinggi} temuan risiko tinggi
                    </span>
                  </span>
                  <span className="h-2 w-24 shrink-0 overflow-hidden rounded-full bg-indigo-soft" aria-hidden="true">
                    <span className="block h-full bg-indigo" style={{ width: `${p.rataSkor}%` }} />
                  </span>
                </button>
                {buka === p.nama && (
                  <ul className="flex flex-col gap-2 border-t border-line p-4">
                    {p.lowongan.map((l) => (
                      <li key={l.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
                        <span className={`font-bold tabular-nums ${warnaSkor(l.skor)}`}>{l.skor}</span>
                        <span className="font-semibold">{l.posisi}</span>
                        {l.url && (
                          <a href={l.url} target="_blank" rel="noreferrer" className="text-xs text-indigo underline">
                            sumber
                          </a>
                        )}
                        <span className="w-full text-xs text-muted">
                          {l.temuan.length ? l.temuan.map((t) => `“${t.kutipan}” (${t.tingkat})`).join(" · ") : "Tidak ada temuan"}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>

        <aside className="flex min-w-0 flex-col gap-3">
          <h2 className="font-display text-xl font-bold">Frasa berisiko paling sering</h2>
          <ul className="flex flex-col gap-2 rounded-2xl border border-line bg-paper p-4">
            {r.frasa_teratas.map((f) => (
              <li key={f.frasa} className="flex items-center justify-between gap-3 text-sm">
                <code className="min-w-0 truncate font-mono">“{f.frasa}”</code>
                <span className="shrink-0 font-semibold tabular-nums">{f.jumlah}×</span>
              </li>
            ))}
            {!r.frasa_teratas.length && <li className="text-sm text-muted">Tidak ada.</li>}
          </ul>
          <p className="text-xs text-muted">
            Dihitung dari lowongan publik yang disalin manual beserta URL sumbernya. Agent menilai teks lowongan, bukan kandidat.
          </p>
        </aside>
      </section>
    </div>
  );
}
