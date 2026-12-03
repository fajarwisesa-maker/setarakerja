"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { LogoMark } from "./art";

export type Tab = "analisis" | "dashboard";

const ITEMS: { id: Tab; label: string }[] = [
  { id: "analisis", label: "Analisis Lowongan" },
  { id: "dashboard", label: "Dashboard Pengawas" },
];

export default function Navbar({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  const refs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  const [bar, setBar] = useState<{ left: number; width: number } | null>(null);

  // Garis oranye meluncur ke tab aktif; diukur ulang saat resize dan setelah font siap.
  useLayoutEffect(() => {
    const ukur = () => {
      const el = refs.current[tab];
      if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth });
    };
    ukur();
    window.addEventListener("resize", ukur);
    document.fonts?.ready.then(ukur);
    return () => window.removeEventListener("resize", ukur);
  }, [tab]);

  return (
    <header className="sticky top-0 z-30 border-b border-[#E9E6DE] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-1 px-4 pt-3 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:px-6 sm:pt-0">
        <span className="flex items-center gap-2.5 text-[22px] font-bold tracking-tight text-[#172C3A] sm:py-3.5">
          <LogoMark />
          SetaraKerja
        </span>
        <nav aria-label="Navigasi utama" className="relative flex sm:justify-self-center">
          {ITEMS.map((it) => (
            <button
              key={it.id}
              ref={(el) => { refs.current[it.id] = el; }}
              onClick={() => onChange(it.id)}
              aria-current={tab === it.id ? "page" : undefined}
              className={`flex flex-1 items-center justify-center whitespace-nowrap px-3 py-3 text-[13px] font-semibold transition-colors sm:flex-none sm:px-7 sm:py-[1.2rem] ${
                tab === it.id ? "text-[#D9733F]" : "text-[#64748B] hover:text-[#172C3A]"
              }`}
            >
              {it.label}
            </button>
          ))}
          <span
            aria-hidden="true"
            className="absolute bottom-0 h-0.5 rounded-full bg-[#E58B67] transition-[left,width] duration-300 ease-out"
            style={bar ? { left: bar.left, width: bar.width } : { opacity: 0 }}
          />
        </nav>
        <span aria-hidden="true" className="hidden sm:block" />
      </div>
    </header>
  );
}
