import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdmin, VOICE_BUCKET } from "@/lib/supabase";

const VOICE_DIR = path.join(process.cwd(), "uploads", "voice");

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") ?? "";

    let memberId = "";
    let text: string | null = null;
    let garmentTag: string | null = null;
    let audioUrl: string | null = null;
    let audioDuration: number | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      memberId = String(formData.get("memberId") ?? "").trim();
      const rawText = formData.get("text");
      text = rawText ? String(rawText).trim() || null : null;
      const rawTag = formData.get("garmentTag");
      garmentTag = rawTag ? String(rawTag).trim() || null : null;
      const rawDuration = formData.get("audioDuration");
      audioDuration = rawDuration ? Number(rawDuration) || null : null;

      const audioFile = formData.get("audio") as File | null;
      if (audioFile && audioFile.size > 0) {
        const ext = audioFile.type.includes("mp4")
          ? "mp4"
          : audioFile.type.includes("ogg")
            ? "ogg"
            : "webm";
        const filename = `voice_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const buffer = Buffer.from(await audioFile.arrayBuffer());

        const supabase = getSupabaseAdmin();
        if (supabase) {
          // Ensure bucket exists (idempotent)
          await supabase.storage.createBucket(VOICE_BUCKET, { public: true }).catch(() => {});
          const { error: uploadError } = await supabase.storage
            .from(VOICE_BUCKET)
            .upload(filename, buffer, {
              contentType: audioFile.type || "audio/webm",
              upsert: false,
            });
          if (uploadError) {
            console.error("Supabase upload error:", uploadError);
            return NextResponse.json(
              { error: "Voice note upload failed" },
              { status: 500 }
            );
          }
          const { data: pub } = supabase.storage.from(VOICE_BUCKET).getPublicUrl(filename);
          audioUrl = pub.publicUrl;
        } else {
          await mkdir(VOICE_DIR, { recursive: true });
          const filePath = path.join(VOICE_DIR, filename);
          await writeFile(filePath, buffer);
          audioUrl = `/api/voice/${filename}`;
        }
      }
    } else {
      const body = await req.json();
      memberId = String(body.memberId ?? "").trim();
      text = body.text ? String(body.text).trim() || null : null;
      garmentTag = body.garmentTag ? String(body.garmentTag).trim() || null : null;
    }

    if (!memberId) {
      return NextResponse.json({ error: "memberId is required" }, { status: 400 });
    }
    if (!text && !audioUrl) {
      return NextResponse.json(
        { error: "Text note ya Voice note me se kam se kam ek zaroori hai" },
        { status: 400 }
      );
    }

    const note = await prisma.note.create({
      data: {
        memberId,
        text,
        audioUrl,
        audioDuration,
        garmentTag,
      },
    });

    return NextResponse.json({ note }, { status: 201 });
  } catch (error) {
    console.error("POST /api/notes error:", error);
    return NextResponse.json({ error: "Failed to save note" }, { status: 500 });
  }
}
