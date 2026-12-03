"use client";
import { useEffect, useState } from "react";

/** Angka menghitung naik dari 0. Langsung menampilkan nilai akhir bila pengguna memilih reduce motion. */
export default function CountUp({ to, suffix = "", ms = 900, delay = 0 }: { to: number; suffix?: string; ms?: number; delay?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    // Reduce motion: durasi 0, jadi frame pertama langsung menampilkan nilai akhir.
    const durasi = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ms;
    let raf = 0;
    let start = 0;
    const step = (now: number) => {
      if (!start) start = now;
      const p = durasi ? Math.min(1, (now - start) / durasi) : 1;
      setV(p < 1 ? Math.round(to * (1 - Math.pow(1 - p, 3))) : to);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    const t = setTimeout(() => { raf = requestAnimationFrame(step); }, delay);
    return () => { clearTimeout(t); cancelAnimationFrame(raf); };
  }, [to, ms, delay]);
  return <>{v.toLocaleString("id-ID")}{suffix}</>;
}
