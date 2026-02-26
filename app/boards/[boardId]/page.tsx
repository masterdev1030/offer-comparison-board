import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BoardView } from "@/components/board/BoardView";

export default async function BoardDetailPage({
  params,
}: {
  params: Promise<{ boardId: string }>;
}) {
  const { boardId } = await params;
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

  if (!board) notFound();

  return (
    <BoardView
      board={{
        id: board.id,
        name: board.name,
        description: board.description ?? undefined,
        offers: board.offers,
        criteria: board.criteria,
      }}
    />
  );
}
