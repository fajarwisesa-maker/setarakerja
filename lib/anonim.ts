import type { BatchLowongan } from "./types";

/**
 * Samarkan identitas sebelum data batch dipublikasikan (public/ bisa dibuka siapa saja).
 * Temuan belum semuanya disetujui peninjau, jadi perusahaan tidak boleh disebut namanya.
 * Nama asli tetap ada di folder evidence/ yang tidak ikut repositori.
 */
export function samarkan(lowongan: BatchLowongan[]): BatchLowongan[] {
  const alias = new Map<string, string>();
  const huruf = (n: number) => (n < 26 ? "" : "A") + String.fromCharCode(65 + (n % 26));
  return lowongan.map((l) => {
    if (!alias.has(l.perusahaan)) alias.set(l.perusahaan, `Perusahaan ${huruf(alias.size)}`);
    return { ...l, perusahaan: alias.get(l.perusahaan)!, posisi: `Lowongan ${l.id}`, url: "" };
  });
}
