import { Download } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ImagePreview } from "@/components/image-preview";
import { DeleteImageButton } from "./delete-image-button";
import { ImageStorage } from "@/lib/db/schema";
import { SearchResult } from "./page";

// Define a type for search results that includes similarity

// Type for the image card that can handle both regular images and search results
type ImageCardProps = {
  image: ImageStorage | SearchResult;
  teamId: string;
  projectId: string;
  similarity?: number;
};

export function ImageCard({
  image,
  teamId,
  projectId,
  similarity,
}: ImageCardProps) {
  // Check if the image has name property (regular ImageStorage) or not (SearchResult)
  const isSearchResult = !("name" in image);

  return (
    <Card className="overflow-hidden flex flex-col rounded-sm">
      <ImagePreview imageKey={image.key} className="w-full" />
      <CardHeader className="py-0">
        <CardTitle
          className="text-sm truncate"
          title={isSearchResult ? "Search Result" : image.name}
        >
          {isSearchResult ? "Search Result" : image.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="py-0">
        {!isSearchResult && (
          <div className="flex gap-2">
            <span className="text-xs text-gray-500">
              {image.size
                ? `${(image.size / 1024 / 1024).toFixed(2)} MB`
                : "Unknown size"}
            </span>
            <span className="text-xs text-gray-500">
              {new Date(image.createdAt).toLocaleDateString()}
            </span>
          </div>
        )}
        {similarity !== undefined && (
          <p className="text-xs text-emerald-600 font-medium mt-1">
            {(similarity * 100).toFixed(1)}% match
          </p>
        )}
      </CardContent>
      <CardFooter className="flex justify-between mt-auto pb-1">
        <a
          href={`/api/download?key=${image.key}`}
          download={isSearchResult ? undefined : image.name}
          target="_blank"
          rel="noopener noreferrer"
          className="text-gray-500 hover:text-gray-700"
        >
          <Download className="h-4 w-4" />
        </a>
        <DeleteImageButton
          imageId={image.id.toString()}
          teamId={teamId}
          projectId={projectId}
        />
      </CardFooter>
    </Card>
  );
}
