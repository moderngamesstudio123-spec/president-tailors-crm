import { NextRequest, NextResponse } from "next/server";
import { unlink } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdmin, VOICE_BUCKET } from "@/lib/supabase";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const note = await prisma.note.findUnique({ where: { id } });
    if (!note) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    await prisma.note.delete({ where: { id } });

    if (note.audioUrl) {
      const filename = path.basename(note.audioUrl.split("?")[0]);
      const supabase = getSupabaseAdmin();
      if (supabase && note.audioUrl.startsWith("http")) {
        await supabase.storage.from(VOICE_BUCKET).remove([filename]).catch(() => {});
      } else {
        const filePath = path.join(process.cwd(), "uploads", "voice", filename);
        await unlink(filePath).catch(() => {});
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/notes/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete note" }, { status: 500 });
  }
}
