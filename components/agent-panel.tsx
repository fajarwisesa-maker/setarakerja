import { CheckCircleIcon, CircleIcon, SpinnerIcon } from "./icons";
import type { NamaLangkah } from "@/lib/types";
import type { Langkah } from "./app-shell";

export const LABEL_LANGKAH: Record<NamaLangkah, { judul: string; detail: string }> = {
  baca: { judul: "Membaca & ekstraksi teks", detail: "Mengambil isi lowongan dari sumber yang Anda berikan." },
  tandai: { judul: "Menandai frasa diskriminatif", detail: "Mencari syarat yang berpotensi menyingkirkan pelamar disabilitas." },
  petakan: { judul: "Memetakan ragam disabilitas", detail: "Mencocokkan tugas jabatan dengan enam ragam disabilitas." },
  akomodasi: { judul: "Menyusun rekomendasi akomodasi", detail: "Menentukan penyesuaian kerja dan estimasi biayanya." },
  tulis_ulang: { judul: "Menghitung skor & menulis versi inklusif", detail: "Menyusun skor akhir dan redaksi lowongan yang ramah disabilitas." },
};

const PANDUAN = [
  { e: "🔍", t: "Tandai syarat berisiko", d: "Frasa seperti ‘sehat jasmani’ dikutip persis dari lowongan." },
  { e: "🧩", t: "Petakan enam ragam disabilitas", d: "Setiap ragam dinilai: bisa, bisa dengan akomodasi, atau perlu kajian." },
  { e: "🛠", t: "Rekomendasikan akomodasi", d: "Saran penyesuaian kerja beserta estimasi biayanya." },
  { e: "✍️", t: "Tulis ulang versi inklusif", d: "Teks siap salin, skor 0–100, dan dasar hukum tiap temuan." },
];

export default function AgentPanel({ busy, langkah }: { busy: boolean; langkah: Langkah[] }) {
  if (busy) {
    const selesai = langkah.filter((l) => l.status === "selesai").length;
    const persen = (selesai / langkah.length) * 100;
    return (
      <div aria-live="polite">
        <div className="mb-1 flex items-center gap-2">
          <span className="pulse-dot h-2.5 w-2.5 rounded-full bg-indigo-600" />
          <h2 className="dsp text-lg font-bold">Agent sedang bekerja</h2>
        </div>
        <p className="text-sm text-slate-600">{selesai} dari {langkah.length} tahap selesai</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={persen} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-indigo-600 transition-all duration-700" style={{ width: `${persen}%` }} />
        </div>
        <ol className="mt-5 space-y-2.5">
          {langkah.map((l) => {
            const info = LABEL_LANGKAH[l.nama];
            return (
              <li key={l.nama} className={`flex items-start gap-3 rounded-xl border p-3 transition ${
                l.status === "berjalan" ? "border-indigo-300 bg-indigo-50"
                : l.status === "selesai" ? "border-emerald-200 bg-emerald-50/60"
                : "border-slate-200 bg-white opacity-70"}`}>
                <span className="mt-0.5 shrink-0">
                  {l.status === "selesai" && <CheckCircleIcon className="text-emerald-700" />}
                  {l.status === "berjalan" && <SpinnerIcon className="text-indigo-600" />}
                  {(l.status === "menunggu" || l.status === "gagal") && <CircleIcon className="text-slate-300" />}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{info.judul} <span className="sr-only">({l.status})</span></p>
                  <p className="mt-0.5 text-xs text-slate-600">{l.detail ?? info.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }
  return (
    <>
      <h2 className="dsp text-base font-bold">Yang akan dikerjakan agent</h2>
      <p className="mt-1 text-xs text-slate-600">Tahap proses akan tampil langsung di sini.</p>
      <ul className="mt-4 space-y-2">
        {PANDUAN.map((x) => (
          <li key={x.t} className="flex gap-3 rounded-xl border border-[#E9E6DE] p-2.5 transition hover:border-indigo-300 hover:bg-indigo-50/50">
            <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-indigo-50 text-base">{x.e}</span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold">{x.t}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-slate-600">{x.d}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-3 rounded-xl bg-[#F5F2EA]/60 p-2.5 text-[11px] leading-relaxed text-slate-600">
        <b className="text-slate-900">Skala skor:</b> di bawah 50 kritis, 50–79 perlu perbaikan, 80 ke atas inklusif.
      </div>
    </>
  );
}
