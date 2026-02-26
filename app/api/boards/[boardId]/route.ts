import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ boardId: string }> }
) {
  const { boardId } = await params;
  try {
    const board = await prisma.board.findUnique({
      where: { id: boardId },
      include: {
        offers: {
          orderBy: { order: "asc" },
          include: { values: true },
        },
        criteria: { orderBy: { order: "asc" } },
      },
    });
    if (!board) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 });
    }
    return NextResponse.json(board);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch board" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ boardId: string }> }
) {
  const { boardId } = await params;
  try {
    const body = await request.json();
    const { name, description } = body as {
      name?: string;
      description?: string;
    };
    const data: { name?: string; description?: string | null } = {};
    if (name !== undefined) data.name = typeof name === "string" ? name.trim() : undefined;
    if (description !== undefined) data.description = typeof description === "string" ? description.trim() : null;
    const board = await prisma.board.update({
      where: { id: boardId },
      data,
    });
    return NextResponse.json(board);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to update board" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ boardId: string }> }
) {
  const { boardId } = await params;
  try {
    await prisma.board.delete({ where: { id: boardId } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to delete board" },
      { status: 500 }
    );
  }
}
