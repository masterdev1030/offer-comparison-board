"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Pencil,
  Trash2,
  ArrowLeft,
  LayoutDashboard,
} from "lucide-react";

type Offer = {
  id: string;
  name: string;
  notes: string | null;
  order: number;
  values: { criterionId: string; value: string | null }[];
};

type Criterion = {
  id: string;
  name: string;
  type: string;
  order: number;
};

type BoardViewProps = {
  board: {
    id: string;
    name: string;
    description?: string;
    offers: Offer[];
    criteria: Criterion[];
  };
};

function getValueMap(offers: Offer[]): Map<string, string | null> {
  const m = new Map<string, string | null>();
  for (const o of offers) {
    for (const v of o.values) {
      m.set(`${o.id}:${v.criterionId}`, v.value);
    }
  }
  return m;
}

export function BoardView({ board: initialBoard }: BoardViewProps) {
  const [board, setBoard] = useState(initialBoard);
  const [newOfferName, setNewOfferName] = useState("");
  const [newOfferNotes, setNewOfferNotes] = useState("");
  const [newCriterionName, setNewCriterionName] = useState("");
  const [newCriterionType, setNewCriterionType] = useState<"text" | "number" | "rating">("text");
  const [editBoardName, setEditBoardName] = useState(board.name);
  const [editBoardDesc, setEditBoardDesc] = useState(board.description ?? "");
  const [openOffer, setOpenOffer] = useState(false);
  const [openCriterion, setOpenCriterion] = useState(false);
  const [openEditBoard, setOpenEditBoard] = useState(false);
  const [savingCell, setSavingCell] = useState<string | null>(null);

  const valueMap = getValueMap(board.offers);

  async function refreshBoard() {
    const res = await fetch(`/api/boards/${board.id}`);
    if (!res.ok) return;
    const data = await res.json();
    setBoard({
      id: data.id,
      name: data.name,
      description: data.description ?? undefined,
      offers: data.offers.map((o: { values?: { criterionId: string; value: string | null }[] }) => ({
        ...o,
        values: o.values ?? [],
      })),
      criteria: data.criteria,
    });
  }

  async function handleAddOffer(e: React.FormEvent) {
    e.preventDefault();
    if (!newOfferName.trim()) return;
    const res = await fetch(`/api/boards/${board.id}/offers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newOfferName.trim(), notes: newOfferNotes.trim() || undefined }),
    });
    if (!res.ok) return;
    setNewOfferName("");
    setNewOfferNotes("");
    setOpenOffer(false);
    await refreshBoard();
  }

  async function handleAddCriterion(e: React.FormEvent) {
    e.preventDefault();
    if (!newCriterionName.trim()) return;
    const res = await fetch(`/api/boards/${board.id}/criteria`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCriterionName.trim(), type: newCriterionType }),
    });
    if (!res.ok) return;
    setNewCriterionName("");
    setNewCriterionType("text");
    setOpenCriterion(false);
    await refreshBoard();
  }

  async function handleUpdateBoard(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/boards/${board.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editBoardName.trim(), description: editBoardDesc.trim() || null }),
    });
    if (!res.ok) return;
    setOpenEditBoard(false);
    await refreshBoard();
  }

  async function handleDeleteOffer(offerId: string) {
    if (!confirm("Delete this offer?")) return;
    const res = await fetch(`/api/offers/${offerId}`, { method: "DELETE" });
    if (!res.ok) return;
    await refreshBoard();
  }

  async function handleDeleteCriterion(criterionId: string) {
    if (!confirm("Delete this criterion? All values will be removed.")) return;
    const res = await fetch(`/api/criteria/${criterionId}`, { method: "DELETE" });
    if (!res.ok) return;
    await refreshBoard();
  }

  async function handleSaveValue(offerId: string, criterionId: string, value: string | null) {
    const key = `${offerId}:${criterionId}`;
    setSavingCell(key);
    try {
      const res = await fetch("/api/values", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offerId, criterionId, value }),
      });
      if (!res.ok) return;
      await refreshBoard();
    } finally {
      setSavingCell(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/boards" className="hover:text-foreground flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" />
          Boards
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold">{board.name}</h1>
          <Dialog open={openEditBoard} onOpenChange={setOpenEditBoard}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon">
                <Pencil className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <form onSubmit={handleUpdateBoard}>
                <DialogHeader>
                  <DialogTitle>Edit board</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input
                      value={editBoardName}
                      onChange={(e) => setEditBoardName(e.target.value)}
                      placeholder="Board name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Description (optional)</Label>
                    <Input
                      value={editBoardDesc}
                      onChange={(e) => setEditBoardDesc(e.target.value)}
                      placeholder="Description"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">Save</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        <div className="flex gap-2">
          <Dialog open={openOffer} onOpenChange={setOpenOffer}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add offer
              </Button>
            </DialogTrigger>
            <DialogContent>
              <form onSubmit={handleAddOffer}>
                <DialogHeader>
                  <DialogTitle>Add offer</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input
                      value={newOfferName}
                      onChange={(e) => setNewOfferName(e.target.value)}
                      placeholder="e.g. Company A"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Notes (optional)</Label>
                    <Input
                      value={newOfferNotes}
                      onChange={(e) => setNewOfferNotes(e.target.value)}
                      placeholder="Notes"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">Add</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
          <Dialog open={openCriterion} onOpenChange={setOpenCriterion}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Add criterion
              </Button>
            </DialogTrigger>
            <DialogContent>
              <form onSubmit={handleAddCriterion}>
                <DialogHeader>
                  <DialogTitle>Add criterion</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input
                      value={newCriterionName}
                      onChange={(e) => setNewCriterionName(e.target.value)}
                      placeholder="e.g. Salary"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select
                      value={newCriterionType}
                      onValueChange={(v) => setNewCriterionType(v as "text" | "number" | "rating")}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text">Text</SelectItem>
                        <SelectItem value="number">Number</SelectItem>
                        <SelectItem value="rating">Rating (1-5)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">Add</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {board.description && (
        <p className="text-muted-foreground text-sm">{board.description}</p>
      )}

      {(board.offers.length === 0 || board.criteria.length === 0) ? (
        <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
          {board.offers.length === 0 && board.criteria.length === 0
            ? "Add at least one offer and one criterion to see the comparison table."
            : board.offers.length === 0
              ? "Add at least one offer."
              : "Add at least one criterion."}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[180px] min-w-[180px] bg-muted/50 font-medium">
                  Criterion
                </TableHead>
                {board.offers.map((offer) => (
                  <TableHead
                    key={offer.id}
                    className="min-w-[140px] align-top font-medium"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span>{offer.name}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 shrink-0"
                        onClick={() => handleDeleteOffer(offer.id)}
                        title="Delete offer"
                      >
                        <Trash2 className="h-3 w-3 text-muted-foreground" />
                      </Button>
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {board.criteria.map((criterion) => (
                <TableRow key={criterion.id}>
                  <TableCell className="bg-muted/30 font-medium align-top">
                    <div className="flex items-center justify-between gap-1">
                      <span>{criterion.name}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 shrink-0"
                        onClick={() => handleDeleteCriterion(criterion.id)}
                        title="Delete criterion"
                      >
                        <Trash2 className="h-3 w-3 text-muted-foreground" />
                      </Button>
                    </div>
                  </TableCell>
                  {board.offers.map((offer) => {
                    const key = `${offer.id}:${criterion.id}`;
                    const current = valueMap.get(key) ?? "";
                    const isSaving = savingCell === key;
                    return (
                      <TableCell key={key} className="align-top p-1">
                        <ValueCell
                          value={current}
                          type={criterion.type}
                          saving={isSaving}
                          onBlur={(value) =>
                            handleSaveValue(offer.id, criterion.id, value || null)
                          }
                        />
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function ValueCell({
  value,
  type,
  saving,
  onBlur,
}: {
  value: string;
  type: string;
  saving: boolean;
  onBlur: (value: string) => void;
}) {
  const [local, setLocal] = useState(value);
  useEffect(() => {
    setLocal(value);
  }, [value]);

  const handleBlur = () => {
    if (local !== value) onBlur(local);
  };

  const inputType = type === "number" ? "number" : "text";
  const placeholder = type === "rating" ? "1-5" : "";

  return (
    <Input
      value={local}
      onChange={(e) => setLocal(e.target.value)}
      onBlur={handleBlur}
      type={inputType}
      placeholder={placeholder}
      className="h-9 min-w-0"
      disabled={saving}
    />
  );
}
