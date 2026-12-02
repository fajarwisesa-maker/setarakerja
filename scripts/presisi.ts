/** Hitung presisi temuan agent dari evidence/review.csv (kolom setuju: ya/tidak). */
import { existsSync, readFileSync, appendFileSync } from "node:fs";
import path from "node:path";
import { parseCsv } from "../lib/csv";

const EVIDENCE = path.resolve(process.cwd(), "..", "evidence");
const REVIEW = path.join(EVIDENCE, "review.csv");

if (!existsSync(REVIEW)) {
  console.error("evidence/review.csv belum ada. Jalankan npm run batch dulu.");
  process.exit(1);
}
const rows = parseCsv(readFileSync(REVIEW, "utf8"));
const norm = (s: string) => s.trim().toLowerCase();
const dinilai = rows.filter((r) => ["ya", "tidak", "y", "t", "yes", "no"].includes(norm(r.setuju ?? "")));
const setuju = dinilai.filter((r) => ["ya", "y", "yes"].includes(norm(r.setuju)));
const belum = rows.length - dinilai.length;

if (!dinilai.length) {
  console.error("Belum ada baris yang dinilai. Isi kolom setuju dengan ya/tidak.");
  process.exit(1);
}
const presisi = Math.round((setuju.length / dinilai.length) * 1000) / 10;
const perTingkat = ["tinggi", "sedang", "perlu_kaji"].map((t) => {
  const d = dinilai.filter((r) => r.tingkat === t);
  const s = d.filter((r) => ["ya", "y", "yes"].includes(norm(r.setuju)));
  return `| ${t} | ${d.length} | ${s.length} | ${d.length ? Math.round((s.length / d.length) * 1000) / 10 : 0}% |`;
});

const md = `
## Presisi (tinjauan manual tim, ${new Date().toISOString()})
| | Nilai |
|---|---|
| Temuan dinilai | ${dinilai.length} dari ${rows.length}${belum ? ` (${belum} belum dinilai)` : ""} |
| Disetujui peninjau | ${setuju.length} |
| **Presisi** | **${presisi}%** |

| Tingkat | Dinilai | Disetujui | Presisi |
|---|---|---|---|
${perTingkat.join("\n")}

Peninjau adalah anggota tim, bukan ahli disabilitas.
`;
appendFileSync(path.join(EVIDENCE, "summary.md"), md);
console.log(md);
