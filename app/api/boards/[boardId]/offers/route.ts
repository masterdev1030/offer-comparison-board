import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ boardId: string }> }
) {
  const { boardId } = await params;
  try {
    const body = await request.json();
    const { name, notes } = body as { name?: string; notes?: string };
    if (!name || typeof name !== "string" || name.trim() === "") {
      return NextResponse.json(
        { error: "name is required" },
        { status: 400 }
      );
    }
    const maxOrder = await prisma.offer.aggregate({
      where: { boardId },
      _max: { order: true },
    });
    const order = (maxOrder._max.order ?? -1) + 1;
    const offer = await prisma.offer.create({
      data: {
        boardId,
        name: name.trim(),
        notes: notes && typeof notes === "string" ? notes.trim() : null,
        order,
      },
    });
    return NextResponse.json(offer);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to create offer" },
      { status: 500 }
    );
  }
}
