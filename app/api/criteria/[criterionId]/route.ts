import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ criterionId: string }> }
) {
  const { criterionId } = await params;
  try {
    const body = await request.json();
    const { name, type, weight, order } = body as {
      name?: string;
      type?: string;
      weight?: number;
      order?: number;
    };
    const data: {
      name?: string;
      type?: string;
      weight?: number;
      order?: number;
    } = {};
    if (name !== undefined) data.name = typeof name === "string" ? name.trim() : undefined;
    if (type === "number" || type === "rating" || type === "text") data.type = type;
    if (typeof weight === "number") data.weight = weight;
    if (typeof order === "number") data.order = order;
    const criterion = await prisma.criterion.update({
      where: { id: criterionId },
      data,
    });
    return NextResponse.json(criterion);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to update criterion" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ criterionId: string }> }
) {
  const { criterionId } = await params;
  try {
    await prisma.criterion.delete({ where: { id: criterionId } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to delete criterion" },
      { status: 500 }
    );
  }
}
