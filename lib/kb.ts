import lexiconData from "./kb/lexicon.json";
import legalData from "./kb/legal_basis.json";
import disabilityData from "./kb/disability_types.json";
import accommodationData from "./kb/accommodations.json";

export type Tingkat = "tinggi" | "sedang" | "perlu_kaji";
export type Biaya = "rendah" | "sedang" | "tinggi";

export interface LexiconEntry {
  id: string;
  pola: string[];
  tingkat_default: Tingkat;
  alasan: string;
  saran: string;
  dasar_hukum: string[];
}
export interface LegalBasis {
  id: string;
  judul: string;
  ringkasan: string;
  perlu_verifikasi: boolean;
  /** Boleh dipakai sebagai dasar hukum sebuah temuan (bukan soal kuota/definisi). */
  untuk_temuan: boolean;
}
export interface DisabilityType {
  id: string;
  nama: string;
  deskripsi: string;
}
export interface Accommodation {
  id: string;
  ragam: string[];
  kebutuhan: string;
  akomodasi: string;
  biaya: Biaya;
  sumber: string;
}

export const LEXICON = lexiconData as LexiconEntry[];
export const LEGAL = legalData as LegalBasis[];
export const DISABILITIES = disabilityData as DisabilityType[];
export const ACCOMMODATIONS = accommodationData as Accommodation[];

export const LEXICON_IDS = LEXICON.map((e) => e.id) as [string, ...string[]];
/** Model hanya boleh memilih dasar hukum yang relevan untuk temuan dan sudah diverifikasi. */
export const DASAR_TEMUAN = LEGAL.filter((l) => l.untuk_temuan && !l.perlu_verifikasi);
export const DASAR_TEMUAN_IDS = DASAR_TEMUAN.map((e) => e.id) as [string, ...string[]];
export const RAGAM_IDS = DISABILITIES.map((e) => e.id) as [string, ...string[]];
export const ACCOMMODATION_IDS = ACCOMMODATIONS.map((e) => e.id) as [string, ...string[]];

export function legalById(id: string): LegalBasis | undefined {
  return LEGAL.find((l) => l.id === id);
}
export function accommodationById(id: string): Accommodation | undefined {
  return ACCOMMODATIONS.find((a) => a.id === id);
}

export interface LexiconHit {
  leksikon_id: string;
  kutipan: string;
  tingkat_default: Tingkat;
  alasan: string;
  saran: string;
  dasar_hukum: string[];
}

/** Pemindaian deterministik: setiap entri leksikon dicari di teks (pola terpanjang dulu). */
export function scanLexicon(text: string): LexiconHit[] {
  const lower = text.toLowerCase();
  const hits: LexiconHit[] = [];
  for (const entry of LEXICON) {
    const patterns = [...entry.pola].sort((a, b) => b.length - a.length);
    for (const p of patterns) {
      const idx = lower.indexOf(p.toLowerCase());
      if (idx >= 0) {
        hits.push({
          leksikon_id: entry.id,
          kutipan: text.slice(idx, idx + p.length),
          tingkat_default: entry.tingkat_default,
          alasan: entry.alasan,
          saran: entry.saran,
          dasar_hukum: entry.dasar_hukum,
        });
        break;
      }
    }
  }
  return hits;
}
