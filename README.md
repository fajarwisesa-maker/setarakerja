# SetaraKerja Agent — Aplikasi

Agent AI yang menandai syarat lowongan yang menyingkirkan pelamar disabilitas, memetakan tugas ke ragam disabilitas, dan menulis ulang lowongan agar inklusif. Konteks lengkap: `../KONTEKS-SetaraKerja.md`.

## Menjalankan

```bash
npm install
cp .env.example .env.local     # isi salah satu opsi: Gemini gratis, Netra, atau Claude
npm run dev                    # http://localhost:3000
```

- `/` — analisis satu lowongan (teks, URL, atau poster gambar), langkah agent tampil live
- `/dashboard` — skor per perusahaan dari hasil batch

## Bukti 50 lowongan

1. Salin `../evidence/postings.template.csv` menjadi `../evidence/postings.csv`, isi 50 lowongan publik (salin manual + URL).
2. `npm run batch` — menulis `../evidence/results.json`, `../evidence/review.csv`, `../evidence/summary.md`, dan `public/hasil-batch.json` (data dashboard). Bisa dihentikan dan dilanjutkan; id yang sudah selesai dilewati. `npm run batch -- --ulang` untuk mengulang semua.
3. Isi kolom `setuju` (ya/tidak) di `review.csv`, lalu `npm run presisi` — presisi ditambahkan ke `summary.md`.

## Cara kerja

| Langkah | Siapa yang mengerjakan |
|---|---|
| Baca | Kode (teks/URL); Claude vision untuk poster |
| Tandai | Leksikon deterministik (`lib/kb/lexicon.json`) + Claude menalar konteks posisi |
| Petakan | Claude, memilih akomodasi hanya dari `lib/kb/accommodations.json` |
| Akomodasi | Kode (ambil teks & biaya dari pustaka) |
| Tulis ulang | Claude |
| Skor | Kode: 100 − 25×tinggi − 12×sedang − 5×perlu kaji |

- Model: diatur di `lib/llm.ts`. Penyedia `openai` = API kompatibel OpenAI (Gemini free tier, Netra Runtime, Groq); penyedia `anthropic` = Claude (default `claude-haiku-5-5`). Output divalidasi zod; untuk model kompatibel OpenAI, output yang tidak sesuai skema dicoba ulang sekali.
- Dasar hukum hanya dari `lib/kb/legal_basis.json`; entri bertanda `perlu_verifikasi: true` wajib dicek sebelum dipakai di submission.
- Kutipan temuan yang tidak ada persis di teks lowongan dibuang (penjaga halusinasi).
- Agent tidak menilai kandidat.

## File penting

- `lib/agent.ts` — orkestrasi 5 langkah
- `lib/kb/*.json` — basis pengetahuan (diperbarui Sam)
- `app/api/analisis/route.ts` — API streaming NDJSON
- `components/` — UI analisis, hasil, dashboard
- `scripts/batch.ts`, `scripts/presisi.ts` — bukti Level 4
