import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const boards = await prisma.board.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        _count: { select: { offers: true, criteria: true } },
      },
    });
    return NextResponse.json(boards);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch boards" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, description } = body as { name?: string; description?: string };
    if (!name || typeof name !== "string" || name.trim() === "") {
      return NextResponse.json(
        { error: "name is required" },
        { status: 400 }
      );
    }
    const board = await prisma.board.create({
      data: {
        name: name.trim(),
        description: description && typeof description === "string" ? description.trim() : null,
      },
    });
    return NextResponse.json(board);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to create board" },
      { status: 500 }
    );
  }
}
