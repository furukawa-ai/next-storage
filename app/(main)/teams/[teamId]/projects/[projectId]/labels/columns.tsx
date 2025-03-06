"use client";

import { Label } from "@/lib/db/schema";
import { ColumnDef } from "@tanstack/react-table";
import { UpsertLabelDialog } from "./upsert-label-dialog";
import { DeleteDialog } from "@/components/delete-dialog";
import { deleteLabelAction } from "./actions";

export const columns: ColumnDef<Label>[] = [
  { accessorKey: "id" },
  { accessorKey: "name" },
  {
    accessorKey: "color",
    cell: ({ row }) => (
      <div className="flex items-center gap-1">
        <div
          className="w-4 h-4 rounded-full"
          style={{ backgroundColor: row.original.color }}
        />
        <span>{row.original.color}</span>
      </div>
    ),
  },
  {
    header: "actions",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <UpsertLabelDialog mode="update" label={row.original} />
        <DeleteDialog
          id={row.original.id.toString()}
          action={deleteLabelAction}
        />
      </div>
    ),
  },
];
