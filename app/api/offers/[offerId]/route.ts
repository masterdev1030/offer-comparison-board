import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ offerId: string }> }
) {
  const { offerId } = await params;
  try {
    const body = await request.json();
    const { name, notes, order } = body as {
      name?: string;
      notes?: string;
      order?: number;
    };
    const data: { name?: string; notes?: string | null; order?: number } = {};
    if (name !== undefined) data.name = typeof name === "string" ? name.trim() : undefined;
    if (notes !== undefined) data.notes = typeof notes === "string" ? notes.trim() : null;
    if (typeof order === "number") data.order = order;
    const offer = await prisma.offer.update({
      where: { id: offerId },
      data,
    });
    return NextResponse.json(offer);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to update offer" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ offerId: string }> }
) {
  const { offerId } = await params;
  try {
    await prisma.offer.delete({ where: { id: offerId } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to delete offer" },
      { status: 500 }
    );
  }
}
