/**
 * Jalankan agent ke semua lowongan di evidence/postings.csv.
 *   npm run batch            (lanjutkan; lewati id yang sudah dianalisis)
 *   npm run batch -- --ulang (analisis ulang semuanya)
 * Hasil: evidence/results.json, evidence/review.csv, evidence/summary.md, public/hasil-batch.json
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { analisisLowongan, pesanGalat } from "../lib/agent";
import { samarkan } from "../lib/anonim";
import { parseCsv, toCsv } from "../lib/csv";
import type { BatchFile, BatchLowongan, HasilAnalisis } from "../lib/types";

const APP = process.cwd();
const EVIDENCE = path.resolve(APP, "..", "evidence");
const POSTINGS = path.join(EVIDENCE, "postings.csv");
const RESULTS = path.join(EVIDENCE, "results.json");
// Paket API gratis punya batas per menit: set BATCH_KONKURENSI=1 di .env.local.
const KONKURENSI = Math.max(1, Number(process.env.BATCH_KONKURENSI) || 3);

interface Baris {
  id: string;
  perusahaan: string;
  jenis: string;
  posisi: string;
  sumber: string;
  url: string;
  tanggal_akses: string;
  teks_lengkap: string;
}
type Rekaman = { id: string; jenis: string; tanggal_akses: string; hasil?: HasilAnalisis; galat?: string };

function muat<T>(file: string, fallback: T): T {
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as T) : fallback;
}

async function main() {
  if (!existsSync(POSTINGS)) {
    console.error(`File tidak ditemukan: ${POSTINGS}\nSalin evidence/postings.template.csv menjadi postings.csv lalu isi 50 lowongan.`);
    process.exit(1);
  }
  const baris = parseCsv(readFileSync(POSTINGS, "utf8")) as unknown as Baris[];
  const valid = baris.filter((b) => b.id && b.teks_lengkap && b.teks_lengkap.length >= 30);
  if (valid.length < baris.length) console.warn(`${baris.length - valid.length} baris dilewati (id atau teks_lengkap kosong/terlalu pendek).`);

  const ulang = process.argv.includes("--ulang");
  const rekaman = new Map<string, Rekaman>(
    ulang ? [] : muat<Rekaman[]>(RESULTS, []).filter((r) => r.hasil).map((r) => [r.id, r]),
  );
  const antre = valid.filter((b) => !rekaman.has(b.id));
  console.log(`${valid.length} lowongan; ${antre.length} akan dianalisis, ${valid.length - antre.length} sudah ada.`);

  const simpan = () => writeFileSync(RESULTS, JSON.stringify([...rekaman.values()], null, 2));
  let selesai = 0;
  async function pekerja() {
    for (;;) {
      const b = antre.shift();
      if (!b) return;
      try {
        const hasil = await analisisLowongan({ jenis: "teks", teks: b.teks_lengkap, sumber_url: b.url });
        if (b.perusahaan) hasil.lowongan.perusahaan = b.perusahaan;
        if (b.posisi) hasil.lowongan.posisi = b.posisi;
        rekaman.set(b.id, { id: b.id, jenis: b.jenis, tanggal_akses: b.tanggal_akses, hasil });
        console.log(`✓ [${++selesai}] ${b.id} ${b.perusahaan} — skor ${hasil.skor}, ${hasil.temuan.length} temuan, ${hasil.durasi_detik}s`);
      } catch (err) {
        rekaman.set(b.id, { id: b.id, jenis: b.jenis, tanggal_akses: b.tanggal_akses, galat: pesanGalat(err) });
        console.error(`✗ [${++selesai}] ${b.id}: ${pesanGalat(err)}`);
      }
      simpan();
    }
  }
  await Promise.all(Array.from({ length: KONKURENSI }, pekerja));

  tulisLaporan([...rekaman.values()].filter((r) => valid.some((b) => b.id === r.id)));
}

function tulisLaporan(semua: Rekaman[]) {
  const ok = semua.filter((r): r is Rekaman & { hasil: HasilAnalisis } => Boolean(r.hasil));
  const gagal = semua.filter((r) => !r.hasil);
  const bermasalah = ok.filter((r) => r.hasil.temuan.some((t) => t.tingkat === "tinggi" || t.tingkat === "sedang"));
  const persen = (n: number, d: number) => (d ? Math.round((n / d) * 1000) / 10 : 0);
  const rata = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : 0);

  const frasa = new Map<string, number>();
  for (const r of ok) {
    const unik = new Set(r.hasil.temuan.map((t) => t.kutipan.toLowerCase().trim()));
    for (const f of unik) frasa.set(f, (frasa.get(f) ?? 0) + 1);
  }
  const frasa_teratas = [...frasa.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([f, jumlah]) => ({ frasa: f, jumlah }));

  const perJenis = (jenis: string) => {
    const xs = ok.filter((r) => r.jenis.toLowerCase() === jenis.toLowerCase());
    const bm = xs.filter((r) => bermasalah.includes(r));
    return { n: xs.length, bm: bm.length, persen: persen(bm.length, xs.length), skor: rata(xs.map((r) => r.hasil.skor)) };
  };
  const bumn = perJenis("BUMN");
  const swasta = perJenis("swasta");
  const temuanSemua = ok.flatMap((r) => r.hasil.temuan);

  const lowongan: BatchLowongan[] = ok.map((r) => ({
    id: r.id,
    perusahaan: r.hasil.lowongan.perusahaan,
    jenis: r.jenis || "lainnya",
    posisi: r.hasil.lowongan.posisi,
    url: r.hasil.lowongan.sumber_url,
    skor: r.hasil.skor,
    durasi_detik: r.hasil.durasi_detik,
    temuan: r.hasil.temuan,
  }));
  const batch: BatchFile = {
    dibuat_pada: new Date().toISOString(),
    ringkasan: {
      jumlah_lowongan: ok.length,
      jumlah_bermasalah: bermasalah.length,
      persen_bermasalah: persen(bermasalah.length, ok.length),
      rata_skor: rata(ok.map((r) => r.hasil.skor)),
      rata_durasi_detik: rata(ok.map((r) => r.hasil.durasi_detik)),
      frasa_teratas,
    },
    lowongan: samarkan(lowongan),
  };
  mkdirSync(path.join(APP, "public"), { recursive: true });
  writeFileSync(path.join(APP, "public", "hasil-batch.json"), JSON.stringify(batch, null, 2));

  // review.csv untuk tinjauan manual (kolom setuju: ya/tidak)
  const lamaReview = existsSync(path.join(EVIDENCE, "review.csv"))
    ? parseCsv(readFileSync(path.join(EVIDENCE, "review.csv"), "utf8"))
    : [];
  const kunci = (id: string, kutipan: string) => `${id}::${kutipan.toLowerCase()}`;
  const keputusanLama = new Map(lamaReview.map((r) => [kunci(r.id, r.kutipan), r]));
  const reviewRows = ok.flatMap((r) =>
    r.hasil.temuan.map((t) => {
      const lama = keputusanLama.get(kunci(r.id, t.kutipan));
      return [r.id, r.hasil.lowongan.perusahaan, r.hasil.lowongan.posisi, t.kutipan, t.tingkat, t.sumber, t.alasan, lama?.setuju ?? "", lama?.catatan ?? ""];
    }),
  );
  writeFileSync(
    path.join(EVIDENCE, "review.csv"),
    toCsv(["id", "perusahaan", "posisi", "kutipan", "tingkat", "sumber", "alasan", "setuju", "catatan"], reviewRows),
  );

  const md = `# Ringkasan Batch SetaraKerja Agent

Dibuat: ${batch.dibuat_pada}
Sumber data: evidence/postings.csv (lowongan publik dari URL yang tercantum; lihat catatan metode)

## Angka utama
| Metrik | Nilai |
|---|---|
| Lowongan berhasil dianalisis | ${ok.length} |
| Gagal dianalisis | ${gagal.length} |
| Lowongan dengan ≥1 syarat berisiko tinggi/sedang | **${bermasalah.length} (${batch.ringkasan.persen_bermasalah}%)** |
| Rata-rata skor inklusif | ${batch.ringkasan.rata_skor}/100 |
| Rata-rata waktu analisis per lowongan | ${batch.ringkasan.rata_durasi_detik} detik |
| Total temuan | ${temuanSemua.length} (tinggi ${temuanSemua.filter((t) => t.tingkat === "tinggi").length}, sedang ${temuanSemua.filter((t) => t.tingkat === "sedang").length}, perlu kaji ${temuanSemua.filter((t) => t.tingkat === "perlu_kaji").length}) |

## Per jenis pemberi kerja
| Jenis | Lowongan | Bermasalah | % | Rata skor |
|---|---|---|---|---|
| BUMN | ${bumn.n} | ${bumn.bm} | ${bumn.persen}% | ${bumn.skor} |
| Swasta | ${swasta.n} | ${swasta.bm} | ${swasta.persen}% | ${swasta.skor} |

## Frasa berisiko paling sering
${frasa_teratas.map((f) => `- "${f.frasa}": ${f.jumlah} lowongan`).join("\n") || "- (tidak ada)"}

## Presisi
Isi kolom \`setuju\` (ya/tidak) di evidence/review.csv, lalu jalankan \`npm run presisi\`.
Catatan: peninjau adalah anggota tim, bukan ahli disabilitas.
${gagal.length ? `\n## Gagal\n${gagal.map((g) => `- ${g.id}: ${g.galat}`).join("\n")}\n` : ""}`;
  writeFileSync(path.join(EVIDENCE, "summary.md"), md);

  console.log(`\nSelesai. ${bermasalah.length}/${ok.length} lowongan (${batch.ringkasan.persen_bermasalah}%) memuat syarat berisiko tinggi/sedang.`);
  console.log("Ditulis: evidence/results.json, evidence/review.csv, evidence/summary.md, setarakerja/public/hasil-batch.json");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
