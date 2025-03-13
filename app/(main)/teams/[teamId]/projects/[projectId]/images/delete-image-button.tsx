"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteImages } from "@/hooks/actions";

export function DeleteImageButton({
  imageId,
  teamId,
  projectId,
}: {
  imageId: string;
  teamId: string;
  projectId: string;
}) {
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteImages([parseInt(imageId)], projectId, teamId);
      toast.success("Image deleted successfully");
      router.refresh();
    } catch (error) {
      console.error("Error deleting image:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to delete image"
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <button
      className="hover:text-destructive cursor-pointer"
      disabled={isDeleting}
      onClick={handleDelete}
    >
      <Trash2 className="h-3 w-3" />
    </button>
  );
}
