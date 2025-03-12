import { getImagesForProject } from "@/lib/db/queries/images";
import { getProjectById } from "@/lib/db/queries/projects";
import { ImageUploader } from "./image-uploader";
import { type ImageType } from "@/lib/db/schema";
import { SearchForm } from "./search-form";
import { searchImagesWithText } from "./actions";
import { ImageCard } from "./image-card";
import { notFound } from "next/navigation";
import { type SearchResults } from "@/lib/embed";
import { PageMenu } from "./page-menu";

export default async function ImagesPage({
  params,
  searchParams,
}: {
  params: Promise<{ teamId: string; projectId: string }>;
  searchParams: Promise<{ query?: string }>;
}) {
  const { teamId, projectId } = await params;
  const { query } = await searchParams;
  const project = await getProjectById(parseInt(projectId));
  if (!project) notFound();

  let images: ImageType[] | SearchResults = [];
  if (query) {
    images = await searchImagesWithText(query, projectId);
  } else {
    images = await getImagesForProject(parseInt(projectId));
  }

  return (
    <div className="flex-1 p-2 space-y-4">
      <div className="flex justify-between items-center">
        <SearchForm teamId={teamId} projectId={projectId} />
        <ImageUploader teamId={teamId} projectId={projectId} />
      </div>

      {images.length === 0 ? (
        <h2 className="text-xl font-semibold">
          {query
            ? "No images found. Try a different search query"
            : "No images yet"}
        </h2>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">
              {query
                ? `Search Results for "${query}" (${images.length})`
                : `Project Images (${images.length})`}
            </h2>
            <PageMenu projectId={projectId} teamId={teamId} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-0.5">
            {images.map((image) => (
              <ImageCard
                key={image.id}
                image={image}
                teamId={teamId}
                projectId={projectId}
                similarity={
                  query && "similarity" in image ? image.similarity : undefined
                }
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
