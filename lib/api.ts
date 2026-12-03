import type { AgentEvent, BatchFile, HasilAnalisis } from "./types";

export type AnalisisInput =
  | { tipe: "teks"; teks: string }
  | { tipe: "url"; url: string }
  | { tipe: "gambar"; file: File };

function keBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(new Error("Gambar tidak bisa dibaca."));
    reader.readAsDataURL(file);
  });
}

/** Panggil agent; setiap perubahan langkah dikirim lewat onLangkah (stream NDJSON). */
export async function analisisLowongan(
  input: AnalisisInput,
  onLangkah: (e: Extract<AgentEvent, { type: "langkah" }>) => void,
): Promise<HasilAnalisis> {
  const body =
    input.tipe === "teks"
      ? { jenis: "teks", teks: input.teks }
      : input.tipe === "url"
        ? { jenis: "url", url: input.url }
        : { jenis: "poster", media_type: input.file.type, data: await keBase64(input.file) };

  const res = await fetch("/api/analisis", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok || !res.body) {
    const j = await res.json().catch(() => null);
    throw new Error(j?.pesan ?? `Server membalas status ${res.status}.`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const baris = buffer.split("\n");
    buffer = baris.pop() ?? "";
    for (const b of baris) {
      if (!b.trim()) continue;
      const e = JSON.parse(b) as AgentEvent;
      if (e.type === "langkah") onLangkah(e);
      else if (e.type === "hasil") return e.data;
      else throw new Error(e.pesan);
    }
  }
  throw new Error("Koneksi ke server terputus sebelum hasil diterima.");
}

/** Hasil batch yang ditulis `npm run batch`. null = belum ada pemindaian. */
export async function ambilDashboard(): Promise<BatchFile | null> {
  const res = await fetch("/hasil-batch.json", { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Dashboard gagal dimuat (${res.status})`);
  const data = (await res.json()) as BatchFile;
  return data.lowongan?.length ? data : null;
}
