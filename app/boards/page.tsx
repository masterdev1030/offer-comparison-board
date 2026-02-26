import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";

export default async function BoardsPage() {
  const boards = await prisma.board.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { offers: true, criteria: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Boards</h1>
        <Button asChild>
          <Link href="/boards/new">
            <Plus className="mr-2 h-4 w-4" />
            New board
          </Link>
        </Button>
      </div>
      {boards.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-muted-foreground mb-4">No boards yet.</p>
            <Button asChild>
              <Link href="/boards/new">Create your first board</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {boards.map((board) => (
            <Link key={board.id} href={`/boards/${board.id}`}>
              <Card className="h-full transition-colors hover:bg-accent/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">{board.name}</CardTitle>
                  {board.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {board.description}
                    </p>
                  )}
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">
                    {board._count.offers} offers · {board._count.criteria} criteria
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
