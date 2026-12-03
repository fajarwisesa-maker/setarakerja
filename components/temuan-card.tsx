import type { Temuan } from "@/lib/types";

const RISIKO: Record<Temuan["tingkat"], { label: string; badge: string; sisi: string; bg: string }> = {
  tinggi: { label: "Risiko tinggi", badge: "bg-red-50 text-red-700 ring-red-200", sisi: "border-l-red-500", bg: "bg-red-50" },
  sedang: { label: "Risiko sedang", badge: "bg-orange-50 text-orange-700 ring-orange-200", sisi: "border-l-orange-500", bg: "bg-orange-50" },
  perlu_kaji: { label: "Perlu dikaji", badge: "bg-amber-50 text-amber-800 ring-amber-200", sisi: "border-l-amber-500", bg: "bg-amber-50" },
};

export default function TemuanCard({ t }: { t: Temuan }) {
  const r = RISIKO[t.tingkat];
  return (
    <article className={`card hv border-l-4 p-5 ${r.sisi}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${r.badge}`}>⚠ {r.label}</span>
        <span className="text-xs text-slate-600">{t.sumber === "leksikon" ? "dari leksikon" : "dari penalaran AI"}</span>
      </div>
      <blockquote className={`mt-3 break-words rounded-lg px-4 py-3 font-semibold text-slate-900 ${r.bg}`}>“{t.kutipan}”</blockquote>
      <p className="mt-3 text-sm leading-relaxed text-slate-700">{t.alasan}</p>
      {t.saran && (
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          <b className="text-slate-900">Saran:</b> {t.saran}
        </p>
      )}
      {t.dasar_hukum && (
        <span className="mt-3 inline-block break-words rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-800">⚖ {t.dasar_hukum}</span>
      )}
      {t.dasar_hukum_perlu_verifikasi && (
        <span className="ml-2 inline-block rounded-lg bg-amber-50 px-2 py-1 text-xs font-medium text-amber-800">pasal perlu diverifikasi</span>
      )}
    </article>
  );
}
