// Kontrak data agent -> UI (lihat KONTEKS-SetaraKerja.md bagian 8).

export type NamaLangkah = "baca" | "tandai" | "petakan" | "akomodasi" | "tulis_ulang";
export type StatusLangkah = "menunggu" | "berjalan" | "selesai" | "gagal";

export interface Temuan {
  kutipan: string;
  alasan: string;
  saran: string;
  dasar_hukum: string;
  dasar_hukum_perlu_verifikasi: boolean;
  tingkat: "tinggi" | "sedang" | "perlu_kaji";
  sumber: "leksikon" | "penalaran";
}

export interface SyaratAman {
  kutipan: string;
  alasan: string;
}

export interface PetaDisabilitas {
  ragam: string;
  nama: string;
  status: "bisa" | "bisa_akomodasi" | "perlu_kaji";
  alasan: string;
  akomodasi: string[];
  biaya: "rendah" | "sedang" | "tinggi" | "-";
}

export interface HasilAnalisis {
  lowongan: { perusahaan: string; posisi: string; sumber_url: string };
  skor: number;
  langkah: { nama: NamaLangkah; status: StatusLangkah }[];
  tugas_inti: string[];
  temuan: Temuan[];
  syarat_aman: SyaratAman[];
  peta_disabilitas: PetaDisabilitas[];
  versi_inklusif: string;
  durasi_detik: number;
  dianalisis_pada: string;
}

export type InputLowongan =
  | { jenis: "teks"; teks: string; sumber_url?: string; perusahaan?: string; posisi?: string }
  | { jenis: "url"; url: string }
  | { jenis: "poster"; media_type: "image/jpeg" | "image/png" | "image/webp" | "image/gif"; data: string; sumber_url?: string };

export type AgentEvent =
  | { type: "langkah"; nama: NamaLangkah; status: StatusLangkah; detail?: string }
  | { type: "hasil"; data: HasilAnalisis }
  | { type: "galat"; pesan: string };

// Format file hasil batch (public/hasil-batch.json) untuk dashboard pengawas.
export interface BatchLowongan {
  id: string;
  perusahaan: string;
  jenis: string; // BUMN | swasta | lainnya
  posisi: string;
  url: string;
  skor: number;
  durasi_detik: number;
  temuan: { kutipan: string; tingkat: Temuan["tingkat"] }[];
}
export interface BatchRingkasan {
  jumlah_lowongan: number;
  jumlah_bermasalah: number; // >=1 temuan tingkat tinggi atau sedang
  persen_bermasalah: number;
  rata_skor: number;
  rata_durasi_detik: number;
  frasa_teratas: { frasa: string; jumlah: number }[];
}
export interface BatchFile {
  dibuat_pada: string;
  ringkasan: BatchRingkasan;
  lowongan: BatchLowongan[];
}

export const URUTAN_LANGKAH: NamaLangkah[] = ["baca", "tandai", "petakan", "akomodasi", "tulis_ulang"];
