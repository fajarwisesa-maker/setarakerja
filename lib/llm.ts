/**
 * Lapisan model: satu fungsi `panggilModel` dengan dua penyedia.
 *
 * - "anthropic": Claude via SDK resmi (output terstruktur native). Butuh ANTHROPIC_API_KEY.
 * - "openai":    API apa pun yang kompatibel OpenAI (Gemini free tier, Netra Runtime, Groq, ...).
 *                Butuh OPENAI_COMPAT_BASE_URL, OPENAI_COMPAT_API_KEY, OPENAI_COMPAT_MODEL.
 *
 * Pilih dengan LLM_PROVIDER; jika kosong, dipilih otomatis dari kunci yang tersedia.
 */
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import OpenAI from "openai";
import { z } from "zod";
import { AgentError } from "./errors";

export type Effort = "low" | "medium" | "high";
export type Bagian =
  | { type: "text"; text: string }
  | { type: "image"; media_type: "image/jpeg" | "image/png" | "image/webp" | "image/gif"; data: string };

type Provider = "anthropic" | "openai";

function provider(): Provider {
  const p = process.env.LLM_PROVIDER?.toLowerCase();
  if (p === "anthropic" || p === "openai") return p;
  if (process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN) return "anthropic";
  if (process.env.OPENAI_COMPAT_API_KEY) return "openai";
  throw new AgentError(
    "Kunci API belum diatur. Isi OPENAI_COMPAT_* (misalnya Gemini gratis) atau ANTHROPIC_API_KEY di .env.local, lalu jalankan ulang server.",
  );
}

/** Nama model yang sedang dipakai, untuk ditampilkan/dicatat. */
export function modelAktif(): string {
  try {
    return provider() === "anthropic"
      ? process.env.SETARAKERJA_MODEL || "claude-haiku-5-5"
      : process.env.OPENAI_COMPAT_MODEL || "(OPENAI_COMPAT_MODEL kosong)";
  } catch {
    return "(belum diatur)";
  }
}

// ---------- Claude ----------

let _anthropic: Anthropic | null = null;

async function viaAnthropic<S extends z.ZodType>(schema: S, system: string, bagian: Bagian[], effort: Effort): Promise<z.infer<S>> {
  if (!_anthropic) _anthropic = new Anthropic();
  const model = process.env.SETARAKERJA_MODEL || "claude-haiku-5-5";
  // Server-side fallback saat model menolak hanya tersedia di Opus/Sonnet/Fable, tidak di Haiku.
  const pakaiFallback = !model.startsWith("claude-haiku");
  const content: Anthropic.Beta.Messages.BetaContentBlockParam[] = bagian.map((b) =>
    b.type === "text"
      ? { type: "text", text: b.text }
      : { type: "image", source: { type: "base64", media_type: b.media_type, data: b.data } },
  );
  const res = await _anthropic.beta.messages.parse({
    model,
    max_tokens: 16000,
    ...(pakaiFallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
    system,
    messages: [{ role: "user", content }],
    output_config: { effort, format: betaZodOutputFormat(schema) },
  });
  if (res.stop_reason === "refusal") throw new AgentError("Model menolak memproses teks ini. Coba lowongan lain.");
  if (res.stop_reason === "max_tokens") throw new AgentError("Jawaban model terpotong. Coba lowongan yang lebih pendek.");
  if (!res.parsed_output) throw new AgentError("Output model tidak sesuai format yang diharapkan.");
  return res.parsed_output as z.infer<S>;
}

// ---------- Kompatibel OpenAI (Gemini, Netra, Groq, ...) ----------

let _openai: OpenAI | null = null;

function ambilJson(teks: string): unknown {
  const bersih = teks.trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  const awal = bersih.indexOf("{");
  const akhir = bersih.lastIndexOf("}");
  if (awal < 0 || akhir < awal) throw new Error("tidak ada objek JSON");
  return JSON.parse(bersih.slice(awal, akhir + 1));
}

async function viaOpenAI<S extends z.ZodType>(schema: S, system: string, bagian: Bagian[]): Promise<z.infer<S>> {
  const baseURL = process.env.OPENAI_COMPAT_BASE_URL;
  const model = process.env.OPENAI_COMPAT_MODEL;
  if (!baseURL || !model) {
    throw new AgentError("Isi OPENAI_COMPAT_BASE_URL dan OPENAI_COMPAT_MODEL di .env.local.");
  }
  if (!_openai) {
    _openai = new OpenAI({ apiKey: process.env.OPENAI_COMPAT_API_KEY, baseURL, maxRetries: 6, timeout: 120_000 });
  }
  const skema = JSON.stringify(z.toJSONSchema(schema));
  const sistem = `${system}\n\nJawab HANYA dengan satu objek JSON yang valid dan sesuai JSON Schema berikut, tanpa teks lain dan tanpa blok kode:\n${skema}`;
  const content: OpenAI.Chat.Completions.ChatCompletionContentPart[] = bagian.map((b) =>
    b.type === "text"
      ? { type: "text", text: b.text }
      : { type: "image_url", image_url: { url: `data:${b.media_type};base64,${b.data}` } },
  );
  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: "system", content: sistem },
    { role: "user", content },
  ];

  // Model gratis kadang keluar dari skema: coba sekali lagi dengan umpan balik galatnya.
  for (let percobaan = 0; percobaan < 2; percobaan++) {
    const res = await _openai.chat.completions.create({ model, messages, response_format: { type: "json_object" } });
    const pilihan = res.choices[0];
    if (pilihan?.finish_reason === "length") throw new AgentError("Jawaban model terpotong. Coba lowongan yang lebih pendek.");
    const teks = pilihan?.message?.content ?? "";
    try {
      const hasil = schema.safeParse(ambilJson(teks));
      if (hasil.success) return hasil.data as z.infer<S>;
      messages.push({ role: "assistant", content: teks });
      messages.push({
        role: "user",
        content: `JSON tidak sesuai skema: ${hasil.error.issues.slice(0, 5).map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}. Kirim ulang JSON lengkap yang sudah diperbaiki.`,
      });
    } catch {
      messages.push({ role: "assistant", content: teks });
      messages.push({ role: "user", content: "Jawaban bukan JSON yang valid. Kirim ulang hanya objek JSON sesuai skema." });
    }
  }
  throw new AgentError("Output model tidak sesuai format yang diharapkan setelah dicoba ulang.");
}

/** Satu panggilan model dengan output terstruktur yang divalidasi zod. */
export async function panggilModel<S extends z.ZodType>(
  schema: S,
  system: string,
  bagian: Bagian[],
  effort: Effort,
): Promise<z.infer<S>> {
  return provider() === "anthropic" ? viaAnthropic(schema, system, bagian, effort) : viaOpenAI(schema, system, bagian);
}

/** Pesan galat yang aman ditampilkan ke pengguna. */
export function pesanGalat(err: unknown): string {
  if (err instanceof AgentError) return err.message;
  if (err instanceof Anthropic.AuthenticationError || err instanceof OpenAI.AuthenticationError) {
    return "Kunci API tidak valid. Periksa isi .env.local.";
  }
  if (err instanceof Anthropic.RateLimitError || err instanceof OpenAI.RateLimitError) {
    return "Batas pemakaian API tercapai (umum pada paket gratis). Tunggu sebentar lalu coba lagi.";
  }
  if (err instanceof Anthropic.NotFoundError || err instanceof OpenAI.NotFoundError) {
    return "Model tidak ditemukan. Periksa nama model di .env.local.";
  }
  if (err instanceof Anthropic.BadRequestError || err instanceof OpenAI.BadRequestError) {
    return `Permintaan ke model ditolak: ${err.message}`;
  }
  if (err instanceof Anthropic.APIError) return `Layanan model sedang bermasalah (status ${err.status}). Coba lagi.`;
  if (err instanceof OpenAI.APIError) return `Layanan model sedang bermasalah (status ${err.status}). Coba lagi.`;
  return "Terjadi kesalahan tak terduga saat menganalisis.";
}
