import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ boardId: string }> }
) {
  const { boardId } = await params;
  try {
    const body = await request.json();
    const { name, type, weight } = body as {
      name?: string;
      type?: string;
      weight?: number;
    };
    if (!name || typeof name !== "string" || name.trim() === "") {
      return NextResponse.json(
        { error: "name is required" },
        { status: 400 }
      );
    }
    const maxOrder = await prisma.criterion.aggregate({
      where: { boardId },
      _max: { order: true },
    });
    const order = (maxOrder._max.order ?? -1) + 1;
    const typeVal = type === "number" || type === "rating" ? type : "text";
    const criterion = await prisma.criterion.create({
      data: {
        boardId,
        name: name.trim(),
        type: typeVal,
        weight: typeof weight === "number" ? weight : 1,
        order,
      },
    });
    return NextResponse.json(criterion);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to create criterion" },
      { status: 500 }
    );
  }
}
