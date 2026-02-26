import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const boardId = searchParams.get("boardId");
  if (!boardId) {
    return NextResponse.json(
      { error: "boardId is required" },
      { status: 400 }
    );
  }
  try {
    const values = await prisma.offerValue.findMany({
      where: {
        offer: { boardId },
      },
      include: {
        offer: true,
        criterion: true,
      },
    });
    return NextResponse.json(values);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to fetch values" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { offerId, criterionId, value } = body as {
      offerId: string;
      criterionId: string;
      value: string | null;
    };
    if (!offerId || !criterionId) {
      return NextResponse.json(
        { error: "offerId and criterionId are required" },
        { status: 400 }
      );
    }
    const val = value == null ? null : String(value);
    const offerValue = await prisma.offerValue.upsert({
      where: {
        offerId_criterionId: { offerId, criterionId },
      },
      create: { offerId, criterionId, value: val },
      update: { value: val },
    });
    return NextResponse.json(offerValue);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to save value" },
      { status: 500 }
    );
  }
}
