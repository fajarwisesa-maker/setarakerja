import { AgentError } from "./errors";
import { panggilModel } from "./llm";
import { z } from "zod";
import {
  ACCOMMODATIONS,
  ACCOMMODATION_IDS,
  DISABILITIES,
  DASAR_TEMUAN,
  DASAR_TEMUAN_IDS,
  LEXICON_IDS,
  RAGAM_IDS,
  accommodationById,
  legalById,
  scanLexicon,
  type Biaya,
} from "./kb";
import type {
  AgentEvent,
  HasilAnalisis,
  InputLowongan,
  NamaLangkah,
  PetaDisabilitas,
  StatusLangkah,
  SyaratAman,
  Temuan,
} from "./types";
import { URUTAN_LANGKAH } from "./types";

const MAKS_KARAKTER = 40_000;

export { AgentError } from "./errors";
export { pesanGalat, modelAktif } from "./llm";

// ---------- Langkah 1: baca ----------

function htmlKeTeks(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<(br|\/p|\/div|\/li|\/h\d|\/tr)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

function urlAman(raw: string): URL {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    throw new AgentError("URL tidak valid.");
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") throw new AgentError("Hanya URL http/https yang didukung.");
  const h = u.hostname.toLowerCase();
  const privat =
    h === "localhost" ||
    h.endsWith(".local") ||
    /^127\./.test(h) ||
    /^10\./.test(h) ||
    /^192\.168\./.test(h) ||
    /^169\.254\./.test(h) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(h) ||
    h === "0.0.0.0" ||
    h.startsWith("[");
  if (privat) throw new AgentError("URL ke jaringan lokal tidak diizinkan.");
  return u;
}

const PosterSchema = z.object({
  terbaca: z.boolean().describe("false jika gambar bukan lowongan kerja atau teks tidak terbaca"),
  teks_lengkap: z.string().describe("Seluruh teks lowongan pada gambar, ditulis ulang apa adanya"),
});

async function bacaInput(input: InputLowongan): Promise<{ teks: string; sumber_url: string }> {
  if (input.jenis === "teks") {
    return { teks: input.teks.trim(), sumber_url: input.sumber_url ?? "" };
  }
  if (input.jenis === "url") {
    const u = urlAman(input.url);
    let res: Response;
    try {
      res = await fetch(u, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; SetaraKerjaBot/0.1)" },
        signal: AbortSignal.timeout(15_000),
      });
    } catch {
      throw new AgentError("Halaman tidak bisa dibuka. Salin teks lowongannya dan tempel langsung.");
    }
    if (!res.ok) throw new AgentError(`Halaman membalas status ${res.status}. Salin teks lowongannya dan tempel langsung.`);
    const teks = htmlKeTeks(await res.text());
    if (teks.length < 80) {
      throw new AgentError("Teks lowongan tidak ditemukan di halaman ini (mungkin dimuat dengan JavaScript). Salin teksnya dan tempel langsung.");
    }
    return { teks, sumber_url: u.toString() };
  }
  const hasil = await panggilModel(
    PosterSchema,
    "Kamu membaca poster lowongan kerja berbahasa Indonesia. Tulis ulang seluruh teks pada gambar apa adanya, termasuk nama perusahaan, posisi, tugas, dan semua persyaratan. Jangan menambah atau menafsirkan.",
    [
      { type: "image", media_type: input.media_type, data: input.data },
      { type: "text", text: "Tulis ulang teks lowongan pada poster ini." },
    ],
    "low",
  );
  if (!hasil.terbaca || hasil.teks_lengkap.trim().length < 30) {
    throw new AgentError("Poster tidak terbaca sebagai lowongan kerja. Coba gambar yang lebih jelas.");
  }
  return { teks: hasil.teks_lengkap.trim(), sumber_url: input.sumber_url ?? "" };
}

// ---------- Langkah 2: tandai ----------

const TINGKAT = ["tinggi", "sedang", "perlu_kaji", "tidak_bermasalah"] as const;

const AnalisisSchema = z.object({
  perusahaan: z.string().describe("Nama perusahaan; tulis 'Tidak disebutkan' jika tidak ada"),
  posisi: z.string().describe("Nama posisi; tulis 'Tidak disebutkan' jika tidak ada"),
  tugas_inti: z.array(z.string()).describe("3-6 tugas inti posisi ini, kalimat pendek"),
  temuan: z.array(
    z.object({
      kutipan: z.string().describe("Kutipan persis dari teks lowongan"),
      leksikon_id: z.enum([...LEXICON_IDS, "tidak_ada"]),
      tingkat: z.enum(TINGKAT),
      alasan: z.string().describe("Alasan singkat dikaitkan dengan tugas inti posisi ini"),
      saran: z.string().describe("Saran perbaikan kalimat syarat"),
      dasar_hukum_id: z.enum(DASAR_TEMUAN_IDS),
    }),
  ),
});

const SYSTEM_TANDAI = `Kamu adalah analis rekrutmen inklusif disabilitas di Indonesia.
Tugasmu menilai syarat-syarat dalam satu lowongan kerja: apakah syarat itu berpotensi menyingkirkan pelamar penyandang disabilitas tanpa alasan yang terkait dengan tugas inti.

Aturan:
- Tentukan dulu tugas inti posisi dari teks lowongan.
- Untuk setiap kecocokan leksikon yang diberikan, putuskan tingkatnya berdasarkan konteks posisi: "tinggi", "sedang", "perlu_kaji", atau "tidak_bermasalah" bila syarat itu memang esensial untuk tugas inti (contoh: tidak buta warna untuk teknisi kabel listrik).
- Kamu boleh menambah temuan lain di luar leksikon (leksikon_id "tidak_ada") hanya jika syaratnya jelas menyingkirkan penyandang disabilitas dan tidak terkait tugas inti.
- "kutipan" wajib disalin persis dari teks lowongan.
- Pilih dasar_hukum_id hanya dari daftar yang diberikan.
- Jangan menilai atau menyebut kandidat tertentu. Fokus pada teks lowongan.
- Tulis dalam Bahasa Indonesia yang ringkas dan jelas.`;

// ---------- Langkah 3: petakan ----------

const PetaSchema = z.object({
  peta: z.array(
    z.object({
      ragam: z.enum(RAGAM_IDS),
      status: z.enum(["bisa", "bisa_akomodasi", "perlu_kaji"]),
      alasan: z.string().describe("Satu kalimat, dikaitkan dengan tugas inti"),
      akomodasi_ids: z.array(z.enum(ACCOMMODATION_IDS)).describe("0-3 akomodasi dari pustaka yang relevan"),
    }),
  ),
});

const SYSTEM_PETAKAN = `Kamu adalah konsultan akomodasi kerja untuk penyandang disabilitas di Indonesia.
Untuk setiap ragam disabilitas (UU 8/2016), nilai apakah tugas inti posisi ini bisa dikerjakan: "bisa", "bisa_akomodasi" (bisa dengan akomodasi yang layak), atau "perlu_kaji" (butuh penilaian lebih lanjut).
Pilih akomodasi hanya dari pustaka yang diberikan. Bersikap realistis dan spesifik terhadap tugas; jangan menjanjikan hal yang tidak masuk akal.
Ini menilai pekerjaan, bukan orang. Tulis dalam Bahasa Indonesia yang ringkas.`;

// ---------- Langkah 5: tulis ulang ----------

const TulisSchema = z.object({
  versi_inklusif: z.string().describe("Teks lowongan lengkap versi inklusif, siap disalin"),
});

const SYSTEM_TULIS = `Kamu menulis ulang lowongan kerja berbahasa Indonesia agar inklusif bagi penyandang disabilitas.
Aturan:
- Pertahankan nama perusahaan, posisi, tugas, kualifikasi pendidikan/keahlian yang relevan, cara melamar, dan tenggat.
- Hapus atau ganti setiap syarat yang ditandai, mengikuti saran yang diberikan.
- Syarat yang dinilai esensial tetap ada, tulis alasannya secara singkat jika perlu.
- Tambahkan satu kalimat yang menyambut pelamar penyandang disabilitas dan mengundang mereka menyampaikan kebutuhan akomodasi.
- Jangan menambah fakta baru (gaji, lokasi, tanggal) yang tidak ada di teks asli.
- Format teks biasa dengan daftar bertanda "-" agar mudah disalin.`;

// ---------- Skor ----------

const BOBOT: Record<Temuan["tingkat"], number> = { tinggi: 25, sedang: 12, perlu_kaji: 5 };

/** Skor deterministik 0-100 dari jumlah dan tingkat temuan. */
export function hitungSkor(temuan: Pick<Temuan, "tingkat">[]): number {
  const potong = temuan.reduce((s, t) => s + BOBOT[t.tingkat], 0);
  return Math.max(0, 100 - potong);
}

const URUT_BIAYA: Biaya[] = ["rendah", "sedang", "tinggi"];

// ---------- Orkestrasi ----------

export async function analisisLowongan(
  input: InputLowongan,
  onEvent: (e: AgentEvent) => void = () => {},
): Promise<HasilAnalisis> {
  const mulai = Date.now();
  const status: Record<NamaLangkah, StatusLangkah> = {
    baca: "menunggu",
    tandai: "menunggu",
    petakan: "menunggu",
    akomodasi: "menunggu",
    tulis_ulang: "menunggu",
  };
  const set = (nama: NamaLangkah, s: StatusLangkah, detail?: string) => {
    status[nama] = s;
    onEvent({ type: "langkah", nama, status: s, detail });
  };

  // 1. Baca
  set("baca", "berjalan", input.jenis === "poster" ? "Membaca poster dengan vision AI" : undefined);
  const { teks, sumber_url } = await bacaInput(input);
  if (teks.length < 30) throw new AgentError("Teks lowongan terlalu pendek untuk dianalisis.");
  if (teks.length > MAKS_KARAKTER) {
    throw new AgentError(`Teks terlalu panjang (${teks.length} karakter). Tempel hanya bagian lowongannya.`);
  }
  set("baca", "selesai", `${teks.length} karakter terbaca`);

  // 2. Tandai: leksikon deterministik, lalu penalaran konteks
  set("tandai", "berjalan");
  const hits = scanLexicon(teks);
  const analisis = await panggilModel(
    AnalisisSchema,
    SYSTEM_TANDAI,
    [
      {
        type: "text",
        text: [
          "<daftar_dasar_hukum>",
          ...DASAR_TEMUAN.map((l) => `- ${l.id}: ${l.judul}. ${l.ringkasan}`),
          "</daftar_dasar_hukum>",
          "<kecocokan_leksikon>",
          hits.length
            ? hits
                .map(
                  (h) =>
                    `- leksikon_id=${h.leksikon_id}; kutipan="${h.kutipan}"; tingkat_default=${h.tingkat_default}; alasan_umum=${h.alasan}; saran=${h.saran}; dasar_hukum_disarankan=${h.dasar_hukum.join(",")}`,
                )
                .join("\n")
            : "(tidak ada kecocokan)",
          "</kecocokan_leksikon>",
          "<lowongan>",
          teks,
          "</lowongan>",
        ].join("\n"),
      },
    ],
    "medium",
  );

  const lower = teks.toLowerCase();
  const temuan: Temuan[] = [];
  const syarat_aman: SyaratAman[] = [];
  for (const t of analisis.temuan) {
    if (!lower.includes(t.kutipan.toLowerCase().trim())) continue; // kutipan harus ada di teks asli
    if (t.tingkat === "tidak_bermasalah") {
      syarat_aman.push({ kutipan: t.kutipan, alasan: t.alasan });
      continue;
    }
    const hukum = legalById(t.dasar_hukum_id);
    temuan.push({
      kutipan: t.kutipan,
      alasan: t.alasan,
      saran: t.saran,
      dasar_hukum: hukum?.judul ?? "",
      dasar_hukum_perlu_verifikasi: hukum?.perlu_verifikasi ?? true,
      tingkat: t.tingkat,
      sumber: t.leksikon_id === "tidak_ada" ? "penalaran" : "leksikon",
    });
  }
  // Kecocokan leksikon yang terlewat oleh model tetap dicatat dengan tingkat default.
  for (const h of hits) {
    const disebut =
      analisis.temuan.some((t) => t.leksikon_id === h.leksikon_id) ||
      temuan.some((t) => t.kutipan.toLowerCase().includes(h.kutipan.toLowerCase()));
    if (!disebut) {
      const hukum = legalById(h.dasar_hukum[0]);
      temuan.push({
        kutipan: h.kutipan,
        alasan: h.alasan,
        saran: h.saran,
        dasar_hukum: hukum?.judul ?? "",
        dasar_hukum_perlu_verifikasi: hukum?.perlu_verifikasi ?? true,
        tingkat: h.tingkat_default,
        sumber: "leksikon",
      });
    }
  }
  set("tandai", "selesai", `${temuan.length} syarat berisiko`);

  // 3-5. Petakan (lalu akomodasi) dan tulis ulang berjalan paralel
  set("petakan", "berjalan");
  set("tulis_ulang", "berjalan");

  const tugasTeks = analisis.tugas_inti.map((t) => `- ${t}`).join("\n");

  const petaPromise = panggilModel(
    PetaSchema,
    SYSTEM_PETAKAN,
    [
      {
        type: "text",
        text: [
          `<posisi>${analisis.posisi}</posisi>`,
          "<tugas_inti>",
          tugasTeks,
          "</tugas_inti>",
          "<ragam_disabilitas>",
          ...DISABILITIES.map((d) => `- ${d.id}: ${d.nama}. ${d.deskripsi}`),
          "</ragam_disabilitas>",
          "<pustaka_akomodasi>",
          ...ACCOMMODATIONS.map((a) => `- ${a.id} [${a.ragam.join(",")}]: ${a.akomodasi} (untuk: ${a.kebutuhan}; biaya ${a.biaya})`),
          "</pustaka_akomodasi>",
        ].join("\n"),
      },
    ],
    "low",
  ).then((p) => {
    set("petakan", "selesai");
    set("akomodasi", "berjalan");
    const peta: PetaDisabilitas[] = DISABILITIES.map((d) => {
      const item = p.peta.find((x) => x.ragam === d.id);
      if (!item) {
        return { ragam: d.id, nama: d.nama, status: "perlu_kaji", alasan: "Belum dinilai.", akomodasi: [], biaya: "-" };
      }
      const akomodasi = [...new Set(item.akomodasi_ids)]
        .map((id) => accommodationById(id))
        .filter((a): a is NonNullable<typeof a> => Boolean(a));
      const biaya = akomodasi.length
        ? URUT_BIAYA[Math.max(...akomodasi.map((a) => URUT_BIAYA.indexOf(a.biaya)))]
        : "-";
      return {
        ragam: d.id,
        nama: d.nama,
        status: item.status,
        alasan: item.alasan,
        akomodasi: akomodasi.map((a) => a.akomodasi),
        biaya,
      };
    });
    set("akomodasi", "selesai");
    return peta;
  });

  const tulisPromise = panggilModel(
    TulisSchema,
    SYSTEM_TULIS,
    [
      {
        type: "text",
        text: [
          "<syarat_ditandai>",
          temuan.length
            ? temuan.map((t) => `- "${t.kutipan}" (${t.tingkat}): ${t.saran}`).join("\n")
            : "(tidak ada)",
          "</syarat_ditandai>",
          "<syarat_esensial>",
          syarat_aman.length ? syarat_aman.map((s) => `- "${s.kutipan}": ${s.alasan}`).join("\n") : "(tidak ada)",
          "</syarat_esensial>",
          "<lowongan_asli>",
          teks,
          "</lowongan_asli>",
        ].join("\n"),
      },
    ],
    "low",
  ).then((t) => {
    set("tulis_ulang", "selesai");
    return t.versi_inklusif;
  });

  const [peta_disabilitas, versi_inklusif] = await Promise.all([petaPromise, tulisPromise]);

  const hasil: HasilAnalisis = {
    lowongan: { perusahaan: analisis.perusahaan, posisi: analisis.posisi, sumber_url },
    skor: hitungSkor(temuan),
    langkah: URUTAN_LANGKAH.map((nama) => ({ nama, status: status[nama] })),
    tugas_inti: analisis.tugas_inti,
    temuan,
    syarat_aman,
    peta_disabilitas,
    versi_inklusif,
    durasi_detik: Math.round((Date.now() - mulai) / 100) / 10,
    dianalisis_pada: new Date().toISOString(),
  };
  onEvent({ type: "hasil", data: hasil });
  return hasil;
}
