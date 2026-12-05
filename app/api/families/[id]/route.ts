import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const family = await prisma.family.findUnique({
      where: { id },
      include: {
        members: {
          orderBy: { createdAt: "asc" },
          include: {
            measurements: {
              orderBy: { recordedAt: "desc" },
            },
            notes: {
              orderBy: { createdAt: "desc" },
            },
            orders: {
              orderBy: { createdAt: "desc" },
            },
          },
        },
      },
    });

    if (!family) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    return NextResponse.json({ family });
  } catch (error) {
    console.error("GET /api/families/[id] error:", error);
    return NextResponse.json({ error: "Failed to load customer" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const family = await prisma.family.update({
      where: { id },
      data: {
        phone: body.phone !== undefined ? String(body.phone).trim() : undefined,
        headName: body.headName !== undefined ? String(body.headName).trim() : undefined,
        address: body.address !== undefined ? String(body.address).trim() || null : undefined,
      },
    });
    return NextResponse.json({ family });
  } catch (error) {
    console.error("PATCH /api/families/[id] error:", error);
    return NextResponse.json({ error: "Failed to update customer" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.family.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/families/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete customer" }, { status: 500 });
  }
}
