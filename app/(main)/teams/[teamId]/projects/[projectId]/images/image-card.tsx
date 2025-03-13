import { ImagePreview } from "@/components/image-preview";
import { DeleteImageButton } from "./delete-image-button";
import { ImageType } from "@/lib/db/schema";
import { SearchResults } from "@/lib/embed";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { generateDownloadUrl } from "@/lib/s3";
import { Loader } from "@/components/loader";

export function ImageCard({
  image,
  teamId,
  projectId,
}: {
  image: ImageType | SearchResults[number];
  teamId: string;
  projectId: string;
}) {
  return (
    <div className="flex flex-col rounded-sm py-0 gap-0">
      <ErrorBoundary fallback={<div>Error</div>}>
        <Suspense fallback={<Loader />}>
          <ImagePreview
            image={image}
            urlPromise={generateDownloadUrl(image.key)}
            className="w-[200px]"
          />
        </Suspense>
      </ErrorBoundary>
      <div className="flex flex-row justify-between items-center px-2">
        <span className="text-xs truncate">
          {"similarity" in image
            ? (image.similarity * 100).toFixed(1) + "% match"
            : new Date(image.createdAt).toLocaleDateString() +
              " " +
              new Date(image.createdAt).toLocaleTimeString("ja-JP", {
                hour: "2-digit",
                minute: "2-digit",
              })}
        </span>
        <DeleteImageButton
          imageId={image.id.toString()}
          teamId={teamId}
          projectId={projectId}
        />
      </div>
    </div>
  );
}
