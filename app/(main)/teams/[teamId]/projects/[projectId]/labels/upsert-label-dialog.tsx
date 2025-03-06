"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import Form from "next/form";
import { useActionState, useState } from "react";
import { createLabelForm } from "./actions";
import { Input } from "@/components/ui/input";
import { Label as UILabel } from "@/components/ui/label";
import { Label } from "@/lib/db/schema";
import { useParams } from "next/navigation";
import { Pencil } from "lucide-react";
type Mode = "create" | "update";

export function UpsertLabelDialog({
  mode,
  label,
}: {
  mode: Mode;
  label?: Label;
}) {
  const { teamId, projectId } = useParams();
  const [state, formAction, isPending] = useActionState(createLabelForm, {
    error: "",
    name: "",
    color: "",
  });

  const [color, setColor] = useState(label?.color ?? "");

  return (
    <Dialog>
      <DialogTrigger asChild>
        {mode === "create" ? (
          <Button className="cursor-pointer">Create Label</Button>
        ) : (
          <Button variant="ghost" size="sm" className="cursor-pointer">
            <Pencil className="w-4 h-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <Form action={formAction}>
          <DialogHeader>
            <DialogTitle>
              {mode === "create" ? "Create Label" : "Update Label"}
            </DialogTitle>
          </DialogHeader>
          <input type="hidden" name="teamId" value={teamId} />
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="id" value={label?.id} />
          <div className="space-y-2">
            <UILabel htmlFor="name">Name</UILabel>
            <Input
              id="name"
              name="name"
              defaultValue={label?.name ?? state?.name ?? ""}
              required
            />
          </div>
          <div className="space-y-2">
            <UILabel htmlFor="color">Color : {color}</UILabel>
            <Input
              type="color"
              id="color"
              name="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              Save
            </Button>
            {state?.error && (
              <div className="text-red-500 text-sm">{state.error}</div>
            )}
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
