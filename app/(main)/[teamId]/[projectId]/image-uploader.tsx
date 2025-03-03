"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function ImageUploader({
  teamId,
  projectId,
}: {
  teamId: string;
  projectId: string;
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const router = useRouter();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setSelectedFiles(acceptedFiles);
  }, []);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      "image/*": [],
    },
    maxFiles: 1,
  });

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    setIsUploading(true);
    toast.info("Uploading image...");

    try {
      // Create FormData and append file and metadata
      const formData = new FormData();
      formData.append("files", selectedFiles[0]);
      formData.append("projectId", projectId);
      formData.append("teamId", teamId);

      // Upload directly to the server-upload endpoint
      const response = await fetch(`/api/server-upload`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to upload image");
      }

      await response.json();

      // Success!
      toast.success("Image uploaded successfully");
      router.refresh();
      setSelectedFiles([]);
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to upload image"
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className="flex w-full items-center justify-center"
      >
        <label className="relative flex w-full cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-6">
          <div className="text-center">
            {isUploading ? (
              <>
                <p className="font-semibold">Uploading Image</p>
                <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                <p className="text-xs text-muted-foreground">
                  Please wait while your image is being uploaded
                </p>
              </>
            ) : selectedFiles.length > 0 ? (
              <p className="mt-2 text-sm font-semibold">
                {selectedFiles[0].name} selected
              </p>
            ) : (
              <>
                <div className="mx-auto max-w-min rounded-md border p-2">
                  <Upload className="mx-auto h-6 w-6" />
                </div>
                <p className="mt-2 text-sm font-semibold">
                  Drag and drop your image here
                </p>
                <p className="text-xs text-muted-foreground">
                  Click to browse (PNG, JPG, etc.)
                </p>
              </>
            )}
          </div>
        </label>

        <Input {...getInputProps()} className="hidden" disabled={isUploading} />
      </div>

      <Button
        onClick={handleUpload}
        disabled={isUploading || selectedFiles.length === 0}
        className="flex items-center gap-2 w-full"
      >
        {isUploading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Uploading...
          </>
        ) : (
          <>
            <Upload className="h-4 w-4" />
            Upload Image
          </>
        )}
      </Button>
    </div>
  );
}
