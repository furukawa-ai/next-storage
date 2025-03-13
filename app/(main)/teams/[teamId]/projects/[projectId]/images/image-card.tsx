import { ImagePreview } from "@/components/image-preview";
import { DeleteImageButton } from "./delete-image-button";
import { SearchResults } from "@/lib/embed";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { generateDownloadUrl } from "@/lib/s3";
import { Loader } from "@/components/loader";
import { ImageWithLabel } from "@/lib/db/queries/images";
import { Badge } from "@/components/ui/badge";

export function ImageCard({
  image,
  teamId,
  projectId,
}: {
  image: ImageWithLabel | SearchResults[number];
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
            className="w-[200px] outline-destructive outline-0 hover:outline-2"
          />
        </Suspense>
      </ErrorBoundary>
      <div className="flex flex-row justify-between items-center px-2">
        <span className="text-xs truncate">
          {"similarity" in image
            ? (image.similarity * 100).toFixed(1) + "% match"
            : image.createdAt.toLocaleDateString("ja-JP", {
                hour: "2-digit",
                minute: "2-digit",
              })}
        </span>
        {"label" in image && image.label && (
          <Badge
            variant="outline"
            className="text-white"
            style={{ backgroundColor: image.label.color }}
          >
            {image.label.name}
          </Badge>
        )}
        <DeleteImageButton
          imageId={image.id.toString()}
          teamId={teamId}
          projectId={projectId}
        />
      </div>
    </div>
  );
}
