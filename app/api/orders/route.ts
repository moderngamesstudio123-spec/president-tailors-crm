import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      where: {
        status: { not: "DELIVERED" },
      },
      include: {
        member: {
          include: {
            family: {
              select: { id: true, phone: true, headName: true, serialNumber: true },
            },
          },
        },
      },
      orderBy: [{ deliveryDate: "asc" }, { createdAt: "desc" }],
      take: 30,
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json({ error: "Failed to load orders" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const memberId = String(body.memberId ?? "").trim();
    const garmentSummary = String(body.garmentSummary ?? "").trim();
    const status = String(body.status ?? "PENDING").trim().toUpperCase();
    const totalAmount =
      body.totalAmount !== undefined && body.totalAmount !== ""
        ? Number(body.totalAmount)
        : null;
    const advancePaid =
      body.advancePaid !== undefined && body.advancePaid !== ""
        ? Number(body.advancePaid)
        : null;
    const deliveryDate = body.deliveryDate ? new Date(String(body.deliveryDate)) : null;
    const notes = body.notes ? String(body.notes).trim() : null;
    let billNumber = body.billNumber ? String(body.billNumber).trim() : "";

    if (!memberId || !garmentSummary) {
      return NextResponse.json(
        { error: "Member aur Garment details zaroori hain" },
        { status: 400 }
      );
    }

    if (!billNumber) {
      const count = await prisma.order.count();
      billNumber = String(2400 + count);
    } else {
      const dup = await prisma.order.findUnique({ where: { billNumber } });
      if (dup) {
        return NextResponse.json(
          { error: `Bill Number "${billNumber}" pehle se exist karta hai` },
          { status: 409 }
        );
      }
    }

    const order = await prisma.order.create({
      data: {
        billNumber,
        memberId,
        garmentSummary,
        status,
        totalAmount,
        advancePaid,
        deliveryDate,
        notes,
      },
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
