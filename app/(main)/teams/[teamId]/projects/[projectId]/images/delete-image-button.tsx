"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
    // <AlertDialog>
    //   <AlertDialogTrigger asChild>
    <Button
      size="icon"
      variant="ghost"
      className=" hover:text-destructive"
      disabled={isDeleting}
      onClick={handleDelete}
    >
      <Trash2 className="h-4 w-4" />
    </Button>
    //   </AlertDialogTrigger>
    //   <AlertDialogContent>
    //     <AlertDialogHeader>
    //       <AlertDialogTitle>Delete Image</AlertDialogTitle>
    //       <AlertDialogDescription>
    //         Are you sure you want to delete this image? This action cannot be
    //         undone.
    //       </AlertDialogDescription>
    //     </AlertDialogHeader>
    //     <AlertDialogFooter>
    //       <AlertDialogCancel>Cancel</AlertDialogCancel>
    //       <AlertDialogAction
    //         onClick={handleDelete}
    //         className="bg-red-500 hover:bg-red-600"
    //       >
    //         {isDeleting ? "Deleting..." : "Delete"}
    //       </AlertDialogAction>
    //     </AlertDialogFooter>
    //   </AlertDialogContent>
    // </AlertDialog>
  );
}
