import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LayoutGrid, Plus } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center gap-8 py-12">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          Offer Comparison Board
        </h1>
        <p className="text-muted-foreground max-w-md">
          Create boards, add offers and criteria, then compare them in one view.
        </p>
      </div>
      <div className="flex gap-4">
        <Button asChild size="lg">
          <Link href="/boards">
            <LayoutGrid className="mr-2 h-4 w-4" />
            View boards
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/boards/new">
            <Plus className="mr-2 h-4 w-4" />
            New board
          </Link>
        </Button>
      </div>
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>How it works</CardTitle>
          <CardDescription>
            Compare job offers, deals, or any options side by side.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>1. Create a board and name it (e.g. &quot;Job offers 2025&quot;).</p>
          <p>2. Add criteria (Salary, Location, Benefits, etc.).</p>
          <p>3. Add offers (Company A, Company B, …).</p>
          <p>4. Fill in values and compare in the table.</p>
        </CardContent>
      </Card>
    </div>
  );
}
