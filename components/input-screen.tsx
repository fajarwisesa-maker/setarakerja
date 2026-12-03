"use client";
import { useRef, useState } from "react";
import {
  BrainIcon, BulbIcon, ChatIcon, EarIcon, EyeIcon, Icon, MindIcon, ShieldIcon, SparkleIcon, WheelchairIcon,
} from "./icons";
import { BannerArt, HeroArt } from "./art";
import AgentPanel from "./agent-panel";
import { CONTOH_LOWONGAN } from "@/lib/contoh";
import type { AnalisisInput } from "@/lib/api";
import type { Langkah } from "./app-shell";

type Mode = "teks" | "url" | "gambar";
const MAKS_MB = 5;
const TIPE_OK = ["image/jpeg", "image/png", "image/webp"];

const MODES: { id: Mode; label: string; desc: string; judul2: string; icon: React.ReactNode }[] = [
  { id: "teks", label: "Tempel Teks", desc: "Tempel seluruh teks lowongan kerja", judul2: "Tempel teks lowongan", icon: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></> },
  { id: "url", label: "Tautan URL", desc: "Masukkan link lowongan dari website", judul2: "Masukkan tautan lowongan", icon: <><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" /><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" /></> },
  { id: "gambar", label: "Poster Gambar", desc: "Unggah poster lowongan dalam bentuk gambar", judul2: "Unggah poster lowongan", icon: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-5-5L5 21" /></> },
];

const KATEGORI = [
  { icon: <WheelchairIcon />, n: "Fisik (daksa)", ring: "bg-[#E3F4EC] text-[#2F8A78]" },
  { icon: <EyeIcon />, n: "Sensorik netra", ring: "bg-[#FDEBD5] text-[#E58B3A]" },
  { icon: <EarIcon />, n: "Sensorik rungu", ring: "bg-[#DDE8F8] text-[#3F6DB5]" },
  { icon: <ChatIcon />, n: "Sensorik wicara", ring: "bg-[#E6E0F7] text-[#7B5FC9]" },
  { icon: <BrainIcon />, n: "Intelektual", ring: "bg-[#FBE0E4] text-[#D9475E]" },
  { icon: <MindIcon />, n: "Mental (psikososial)", ring: "bg-[#E3F4EC] text-[#2F8A78]" },
];

const NomorLangkah = ({ n }: { n: number }) => (
  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#116B5B] text-xs font-bold text-white">{n}</span>
);

export default function InputScreen({ onSubmit, busy, langkah }: {
  onSubmit: (i: AnalisisInput) => void;
  busy: boolean;
  langkah: Langkah[];
}) {
  const [mode, setMode] = useState<Mode>("teks");
  const [teks, setTeks] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const aktif = MODES.find((m) => m.id === mode)!;

  function pilihFile(f: File | undefined | null) {
    if (!f) return;
    if (!TIPE_OK.includes(f.type)) return setError("Format harus JPG, PNG, atau WEBP.");
    if (f.size > MAKS_MB * 1024 * 1024) return setError(`Ukuran file maksimal ${MAKS_MB} MB.`);
    setError(null);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }
  function hapusFile() {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    if (inputRef.current) inputRef.current.value = "";
  }
  function kirim() {
    setError(null);
    if (mode === "teks") {
      if (teks.trim().length < 30) return setError("Tempel teks lowongan minimal 30 karakter.");
      return onSubmit({ tipe: "teks", teks: teks.trim() });
    }
    if (mode === "url") {
      try {
        const u = new URL(url.trim());
        if (!/^https?:$/.test(u.protocol)) throw new Error();
      } catch {
        return setError("Masukkan tautan lengkap, diawali http:// atau https://");
      }
      return onSubmit({ tipe: "url", url: url.trim() });
    }
    if (!file) return setError("Pilih gambar poster lowongan terlebih dahulu.");
    onSubmit({ tipe: "gambar", file });
  }

  return (
    <div className="page-glow">
      <section>
        <div className="mx-auto grid max-w-[1120px] items-center gap-4 px-4 pb-6 pt-8 sm:px-6 sm:pt-12 md:grid-cols-[1fr_1fr]">
          <div>
            <h1 className="rise max-w-[28rem] text-[2rem] font-extrabold leading-[1.15] text-[#172C3A] sm:text-[2.75rem]">Analisis lowongan kerja yang inklusif</h1>
            <p style={{ "--d": "120ms" } as React.CSSProperties} className="rise mt-5 max-w-[26rem] text-sm leading-relaxed text-[#475569] sm:text-[15px]">
              Periksa teks, tautan, atau poster lowongan kerja apakah sudah inklusif dan tidak menyingkirkan penyandang disabilitas.
            </p>
          </div>
          <div className="rise" style={{ "--d": "200ms" } as React.CSSProperties}><HeroArt /></div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1120px] space-y-5 px-4 pb-10 sm:px-6">
        <div className={busy ? "grid gap-4 lg:grid-cols-[minmax(0,1fr)_19.5rem]" : ""}>
          <div style={{ "--d": "250ms" } as React.CSSProperties} className={`rise card p-5 sm:p-7 ${busy ? "pointer-events-none opacity-60" : ""}`} aria-busy={busy}>
            <h2 className="flex items-center gap-3 text-sm font-bold tracking-normal"><NomorLangkah n={1} />Pilih cara memasukkan lowongan</h2>
            <div role="radiogroup" aria-label="Cara memasukkan lowongan" className="mt-4 grid gap-3 sm:grid-cols-3">
              {MODES.map((m) => {
                const a = mode === m.id;
                return (
                  <button key={m.id} role="radio" aria-checked={a} onClick={() => { setMode(m.id); setError(null); }}
                    className={`flex min-h-[4.75rem] items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${
                      a ? "border-[#BFE3D6] bg-[#EAF6F1]" : "border-[#E9E6DE] bg-white"}`}>
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg transition-all duration-300 ${a ? "scale-110 bg-[#D5EDE5] text-[#116B5B]" : "bg-[#F5F2EA] text-[#172C3A]"}`}>
                      <Icon size={20} sw={1.9}>{m.icon}</Icon>
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] font-bold text-[#172C3A]">{m.label}</span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-[#64748B]">{m.desc}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <h2 className="mt-7 flex items-center gap-3 text-sm font-bold tracking-normal"><NomorLangkah n={2} />{aktif.judul2}</h2>
            <div key={mode} className="fade-in mt-3">
              {mode === "teks" && (
                <div>
                  <label htmlFor="teks" className="sr-only">Teks lowongan</label>
                  <div className="relative">
                    <textarea id="teks" rows={4} maxLength={10000} value={teks} onChange={(e) => setTeks(e.target.value)}
                      placeholder="Tempel seluruh teks lowongan di sini, termasuk tanggung jawab dan persyaratan..."
                      className="h-[7.5rem] w-full resize-y rounded-xl border border-[#E9E6DE] bg-white p-4 pb-8 text-[13px] leading-relaxed placeholder:text-[#94A3B8] transition-shadow focus:border-[#116B5B] focus:shadow-[0_0_0_4px_rgba(17,107,91,0.10)]" />
                    <span className={`pointer-events-none absolute bottom-2.5 right-4 text-[11px] transition-colors ${teks.length > 9000 ? "font-bold text-[#D6403F]" : "text-[#64748B]"}`}>{teks.length} / 10000</span>
                  </div>
                </div>
              )}
              {mode === "url" && (
                <div>
                  <label htmlFor="url" className="sr-only">URL halaman lowongan</label>
                  <input id="url" type="url" value={url} onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://karier.perusahaan.co.id/lowongan/staf-administrasi"
                    className="w-full rounded-xl border border-[#E9E6DE] bg-white px-4 py-3 text-sm placeholder:text-[#94A3B8] focus:border-[#116B5B]" />
                  <p className="mt-2 text-sm text-[#64748B]">Beberapa situs memuat lowongan dengan JavaScript. Jika gagal, salin teksnya ke tab Tempel Teks.</p>
                </div>
              )}
              {mode === "gambar" && (
                <div>
                  <input ref={inputRef} id="gambar" type="file" accept={TIPE_OK.join(",")} className="sr-only" onChange={(e) => pilihFile(e.target.files?.[0])} />
                  {!file ? (
                    <label htmlFor="gambar"
                      onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add("border-indigo-600", "bg-indigo-50"); }}
                      onDragLeave={(e) => e.currentTarget.classList.remove("border-indigo-600", "bg-indigo-50")}
                      onDrop={(e) => { e.preventDefault(); e.currentTarget.classList.remove("border-indigo-600", "bg-indigo-50"); pilihFile(e.dataTransfer.files?.[0]); }}
                      className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-[#D9D5CA] bg-white px-4 py-10 text-center transition hover:border-indigo-500 hover:bg-indigo-50">
                      <span aria-hidden="true" className="text-4xl">🖼</span>
                      <span className="font-semibold">Tarik gambar ke sini, atau klik untuk memilih</span>
                      <span className="text-sm text-[#64748B]">JPG, PNG, WEBP, maks {MAKS_MB} MB</span>
                    </label>
                  ) : (
                    <div className="flex items-center gap-4 rounded-xl border border-[#E9E6DE] bg-[#FAF8F3] p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {preview && <img src={preview} alt="Pratinjau poster" className="h-24 w-24 rounded-lg object-cover" />}
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-semibold">{file.name}</p>
                        <p className="text-sm text-[#64748B]">{(file.size / 1024).toFixed(0)} KB</p>
                      </div>
                      <button onClick={hapusFile} aria-label="Hapus gambar" className="rounded-lg p-2 text-[#64748B] hover:bg-slate-200">✕</button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700 ring-1 ring-red-200">{error}</p>}

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <p className="flex flex-1 flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-[#F5F2EA] px-3.5 py-3 text-[11px] text-[#475569]">
                <BulbIcon className="text-[#E5A53A]" />
                <span>{mode === "teks" ? <><b>Tips:</b> Pastikan teks lengkap agar analisis lebih akurat.</> : "Biasanya 20–60 detik."}</span>
                {mode === "teks" && (
                  <button type="button" onClick={() => setTeks(CONTOH_LOWONGAN)} className="ml-auto font-bold text-[#116B5B] underline decoration-[#C7ED78] decoration-2 underline-offset-2 hover:decoration-[#116B5B]">
                    Isi contoh
                  </button>
                )}
              </p>
              <button onClick={kirim} disabled={busy} className="btn-sheen inline-flex items-center justify-center gap-2 rounded-xl bg-[#116B5B] px-6 py-3 text-[13px] font-bold text-white shadow-sm transition hover:bg-[#0D5548] active:scale-[.98] disabled:opacity-70 sm:min-w-[14.5rem]">
                <SparkleIcon className={busy ? "animate-spin" : ""} /> {busy ? "Menganalisis…" : "Analisis Lowongan"}
              </button>
            </div>
          </div>

          {busy && (
            <aside className="card p-4 sm:p-5 lg:self-start">
              <AgentPanel busy={busy} langkah={langkah} />
            </aside>
          )}
        </div>

        <div style={{ "--d": "350ms" } as React.CSSProperties} className="rise card p-5 sm:p-6">
          <h2 className="text-sm font-bold tracking-normal">Kami menilai tugas untuk 6 ragam disabilitas (UU 8/2016)</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {KATEGORI.map((k, i) => (
              <div key={k.n} style={{ "--d": `${450 + i * 70}ms` } as React.CSSProperties} className="rise hv group rounded-xl bg-[#FAF8F3] px-2 py-4 text-center">
                <span aria-hidden="true" className={`mx-auto grid h-12 w-12 place-items-center rounded-full transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-110 ${k.ring}`}>{k.icon}</span>
                <p className="mt-2.5 text-[11px] font-bold leading-snug text-[#172C3A]">{k.n}</p>
              </div>
            ))}
          </div>
        </div>

        <div style={{ "--d": "900ms" } as React.CSSProperties} className="rise flex flex-col items-start gap-4 overflow-hidden rounded-2xl border border-[#E9E6DE] bg-gradient-to-r from-[#F1EEE5] to-[#F8F6EF] p-5 sm:flex-row sm:items-center sm:px-6">
          <span className="fx-shield grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#FDF0EA] text-[#E58B3A] ring-1 ring-[#F3D5C2]"><ShieldIcon size={28} /></span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold tracking-normal">Sistem analisis inklusif</p>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-[#475569]">AI kami akan menandai syarat berisiko dan memberikan saran perbaikan agar lowongan lebih inklusif dan setara.</p>
          </div>
          <BannerArt />
        </div>
      </section>
    </div>
  );
}
