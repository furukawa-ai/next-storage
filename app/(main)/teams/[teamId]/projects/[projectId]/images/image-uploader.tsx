"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, Loader2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function ImageUploader({
  teamId,
  projectId,
}: {
  teamId: string;
  projectId: string;
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setSelectedFiles((prev) => [...prev, ...acceptedFiles]);
  }, []);

  const removeFile = useCallback((index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      "image/*": [],
    },
    maxFiles: 1000,
  });

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    setIsUploading(true);
    toast.info(
      `Uploading ${selectedFiles.length} image${
        selectedFiles.length > 1 ? "s" : ""
      }...`
    );

    try {
      const formData = new FormData();
      selectedFiles.forEach((file) => {
        formData.append("files", file);
      });
      formData.append("projectId", projectId);
      formData.append("teamId", teamId);

      const response = await fetch(`/api/server-upload`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        toast.error(error.error || `Failed to upload images (${response.status}: ${response.statusText})`);
        throw new Error(error.error || `Failed to upload images (${response.status}: ${response.statusText})`);
      }

      await response.json();

      toast.success(
        `${selectedFiles.length} image${
          selectedFiles.length > 1 ? "s" : ""
        } uploaded successfully`
      );
      router.refresh();
      setSelectedFiles([]);
      setIsOpen(false);
    } catch (error) {
      console.error("Error uploading images:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to upload images"
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2">
          <Upload className="h-4 w-4" />
          Upload Images
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Upload Images</DialogTitle>
          <DialogDescription>
            Upload images to your project. You can upload up to 10 images at
            once.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div
            {...getRootProps()}
            className="flex w-full items-center justify-center"
          >
            <label className="relative flex w-full cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-6">
              <div className="text-center">
                {isUploading ? (
                  <>
                    <p className="font-semibold">Uploading Images</p>
                    <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                    <p className="text-xs text-muted-foreground">
                      Please wait while your images are being uploaded
                    </p>
                  </>
                ) : (
                  <>
                    <div className="mx-auto max-w-min rounded-md border p-2">
                      <Upload className="mx-auto h-6 w-6" />
                    </div>
                    <p className="mt-2 text-sm font-semibold">
                      Drag and drop your images here
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Click to browse (PNG, JPG, etc.)
                    </p>
                  </>
                )}
              </div>
            </label>
            <Input
              {...getInputProps()}
              className="hidden"
              disabled={isUploading}
            />
          </div>

          {selectedFiles.length > 0 && !isUploading && (
            <div className="mt-4 space-y-2">
              <p className="text-sm font-medium">
                Selected Images ({selectedFiles.length})
              </p>
              <div className="max-h-40 overflow-y-auto rounded-md border p-2">
                {selectedFiles.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between py-1"
                  >
                    <span className="text-sm truncate max-w-[80%]">
                      {file.name}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFile(index);
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Button
            onClick={handleUpload}
            disabled={isUploading || selectedFiles.length === 0}
            className="flex items-center gap-2 w-full"
          >
            {isUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Upload{" "}
                {selectedFiles.length > 0
                  ? `${selectedFiles.length} Image${
                      selectedFiles.length > 1 ? "s" : ""
                    }`
                  : "Images"}
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
