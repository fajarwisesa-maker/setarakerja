import { z } from "zod";
import { analisisLowongan, pesanGalat } from "@/lib/agent";
import type { AgentEvent, InputLowongan } from "@/lib/types";

export const maxDuration = 120;

const InputSchema = z.discriminatedUnion("jenis", [
  z.object({
    jenis: z.literal("teks"),
    teks: z.string().min(30, "Teks lowongan terlalu pendek.").max(40_000, "Teks lowongan terlalu panjang."),
    sumber_url: z.string().optional(),
  }),
  z.object({ jenis: z.literal("url"), url: z.string().min(8, "URL tidak valid.") }),
  z.object({
    jenis: z.literal("poster"),
    media_type: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif"]),
    data: z.string().max(7_000_000, "Gambar terlalu besar (maks sekitar 5 MB)."),
    sumber_url: z.string().optional(),
  }),
]);

export async function POST(request: Request) {
  let input: InputLowongan;
  try {
    const parsed = InputSchema.safeParse(await request.json());
    if (!parsed.success) {
      return Response.json({ pesan: parsed.error.issues[0]?.message ?? "Input tidak valid." }, { status: 400 });
    }
    input = parsed.data;
  } catch {
    return Response.json({ pesan: "Body permintaan harus JSON." }, { status: 400 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const kirim = (e: AgentEvent) => controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
      try {
        await analisisLowongan(input, kirim);
      } catch (err) {
        console.error("[analisis]", err);
        kirim({ type: "galat", pesan: pesanGalat(err) });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
