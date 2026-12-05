import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const memberId = String(body.memberId ?? "").trim();
    const garmentType = String(body.garmentType ?? "SHIRT").trim().toUpperCase();
    const label = body.label ? String(body.label).trim() : null;
    const unit = body.unit ? String(body.unit).trim() : "inch";
    const dataObj = body.data ?? {};

    if (!memberId) {
      return NextResponse.json({ error: "memberId is required" }, { status: 400 });
    }

    const measurement = await prisma.measurement.create({
      data: {
        memberId,
        garmentType,
        label,
        unit,
        data: JSON.stringify(dataObj),
      },
    });

    const member = await prisma.member.findUnique({
      where: { id: memberId },
      select: { familyId: true },
    });
    if (member) {
      await prisma.family.update({
        where: { id: member.familyId },
        data: { updatedAt: new Date() },
      });
    }

    return NextResponse.json({ measurement }, { status: 201 });
  } catch (error) {
    console.error("POST /api/measurements error:", error);
    return NextResponse.json({ error: "Failed to save measurement" }, { status: 500 });
  }
}
