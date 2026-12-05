import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const familyId = String(body.familyId ?? "").trim();
    const name = String(body.name ?? "").trim();
    const relation = String(body.relation ?? "Other").trim();
    const phone = body.phone ? String(body.phone).trim() : null;

    if (!familyId || !name) {
      return NextResponse.json({ error: "Member name zaroori hai" }, { status: 400 });
    }

    const member = await prisma.member.create({
      data: {
        familyId,
        name,
        relation,
        phone,
      },
      include: {
        measurements: true,
        notes: true,
        orders: true,
      },
    });

    await prisma.family.update({
      where: { id: familyId },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({ member }, { status: 201 });
  } catch (error) {
    console.error("POST /api/members error:", error);
    return NextResponse.json({ error: "Failed to add family member" }, { status: 500 });
  }
}
