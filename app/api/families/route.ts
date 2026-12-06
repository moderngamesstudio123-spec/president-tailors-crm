import { NextRequest, NextResponse } from "next/server";
import { prisma, resolvedDbUrl } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const q = (req.nextUrl.searchParams.get("q") ?? "").trim();

    const families = await prisma.family.findMany({
      where: q
        ? {
            OR: [
              { phone: { contains: q } },
              { headName: { contains: q } },
              { serialNumber: { contains: q } },
              {
                members: {
                  some: {
                    OR: [
                      { name: { contains: q } },
                      { phone: { contains: q } },
                      {
                        orders: {
                          some: {
                            billNumber: { contains: q },
                          },
                        },
                      },
                    ],
                  },
                },
              },
            ],
          }
        : undefined,
      include: {
        members: {
          orderBy: { createdAt: "asc" },
          include: {
            orders: {
              select: { id: true, billNumber: true, status: true },
              orderBy: { createdAt: "desc" },
              take: 3,
            },
            _count: {
              select: { measurements: true, orders: true, notes: true },
            },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
      take: q ? 30 : 20,
    });

    return NextResponse.json({ families });
  } catch (error) {
    console.error("GET /api/families error:", error);
    return NextResponse.json({ error: "Failed to search customers" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const phone = String(body.phone ?? "").trim();
    const headName = String(body.headName ?? "").trim();
    const address = body.address ? String(body.address).trim() : null;
    let serialNumber = body.serialNumber ? String(body.serialNumber).trim() : "";

    if (!phone || !headName) {
      return NextResponse.json(
        { error: "Phone number aur Name dono zaroori hain" },
        { status: 400 }
      );
    }

    const existing = await prisma.family.findUnique({ where: { phone } });
    if (existing) {
      return NextResponse.json(
        {
          error: "Yeh phone number pehle se registered hai",
          existingFamilyId: existing.id,
        },
        { status: 409 }
      );
    }

    if (!serialNumber) {
      const count = await prisma.family.count();
      serialNumber = String(101 + count);
    } else {
      const existingSerial = await prisma.family.findUnique({ where: { serialNumber } });
      if (existingSerial) {
        return NextResponse.json(
          {
            error: `Serial Number "${serialNumber}" pehle se use ho chuka hai`,
            existingFamilyId: existingSerial.id,
          },
          { status: 409 }
        );
      }
    }

    const family = await prisma.family.create({
      data: {
        serialNumber,
        phone,
        headName,
        address,
        members: {
          create: {
            name: headName,
            relation: "Self",
            phone,
          },
        },
      },
      include: {
        members: true,
      },
    });

    return NextResponse.json({ family }, { status: 201 });
  } catch (error) {
    console.error("POST /api/families error:", error);
    const msg = error instanceof Error ? error.message : "Failed to create customer";
    const prefix = resolvedDbUrl ? resolvedDbUrl.slice(0, 14) : "EMPTY";
    return NextResponse.json({ error: `${msg} [DB prefix: ${prefix}]` }, { status: 500 });
  }
}
