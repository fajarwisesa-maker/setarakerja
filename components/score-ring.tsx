"use client";
import { useEffect, useState } from "react";
import { nadaSkor } from "@/lib/ui";

export default function ScoreRing({ skor, ukuran = 176 }: { skor: number; ukuran?: number }) {
  const [tampil, setTampil] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setTampil(skor), 50);
    return () => clearTimeout(t);
  }, [skor]);

  const nada = nadaSkor(skor);
  const stroke = 13;
  const r = (ukuran - stroke) / 2;
  const k = 2 * Math.PI * r;

  return (
    <div className="relative shrink-0" style={{ width: ukuran, height: ukuran }} role="img" aria-label={`Skor inklusif ${skor} dari 100, ${nada.label}`}>
      <svg width={ukuran} height={ukuran} className="-rotate-90" aria-hidden="true">
        <circle cx={ukuran / 2} cy={ukuran / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
        <circle cx={ukuran / 2} cy={ukuran / 2} r={r} fill="none" stroke={nada.warna} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={k} strokeDashoffset={k - (k * tampil) / 100} style={{ transition: "stroke-dashoffset 1.1s ease-out" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`dsp text-5xl font-extrabold ${nada.teks}`}>{skor}</span>
        <span className="text-xs font-medium text-slate-600">dari 100</span>
      </div>
    </div>
  );
}
