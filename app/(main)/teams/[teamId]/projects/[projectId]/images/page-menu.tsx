"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ImgCardContext } from "@/hooks/image-card-context";
import { Trash2, Loader2 } from "lucide-react";
import { use, useState } from "react";
import { toast } from "sonner";
import { Label } from "@/lib/db/schema";
export function PageMenu({
  projectId,
  teamId,
  labels,
}: {
  projectId: string;
  teamId: string;
  labels: Label[];
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [labelId, setLabelId] = useState("");
  // const router = useRouter();
  const ctx = use(ImgCardContext);
  if (!ctx) throw new Error("PageMenu must be used within ImgCardProvider");
  if (ctx.selectedImageCards.length === 0) return null;

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      await ctx.deleteSelectedImages(projectId, teamId);
      toast.success("Image deleted successfully");
      // router.refresh();
    } catch (error) {
      console.error("Error deleting image:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to delete image"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleAssignLabel = async () => {
    await ctx.upsertLabelToSelectedImages(labelId);
  };

  return (
    <div className="flex items-center gap-2">
      <Select value={labelId} onValueChange={(value) => setLabelId(value)}>
        <SelectTrigger>
          <SelectValue placeholder="Select a label" />
        </SelectTrigger>
        <SelectContent>
          {labels.map((label) => (
            <SelectItem key={label.id} value={label.id.toString()}>
              {label.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        size="sm"
        className="bg-destructive"
        disabled={isLoading}
        onClick={handleAssignLabel}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            <span>Assign Label</span>
          </>
        )}
      </Button>
      <Button
        size="sm"
        className="bg-destructive"
        disabled={isLoading}
        onClick={handleDelete}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            <Trash2 className="h-4 w-4" />
            <span>Delete {ctx.selectedImageCards.length} images</span>
          </>
        )}
      </Button>
    </div>
  );
}
