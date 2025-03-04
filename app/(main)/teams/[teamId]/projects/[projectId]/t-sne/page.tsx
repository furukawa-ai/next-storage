import { getImagesForProject } from "@/lib/db/queries/images";
import { TSNEVisualization } from "./tsne";
import { getProjectById } from "@/lib/db/queries/projects";
import { notFound } from "next/navigation";

export default async function TSNESPage({
  params,
}: {
  params: Promise<{ teamId: string; projectId: string }>;
}) {
  const { projectId } = await params;
  const project = await getProjectById(parseInt(projectId));
  if (!project) notFound();

  const images = await getImagesForProject(parseInt(projectId));
  return (
    <TSNEVisualization
      data={images
        .filter((image) => image.embedding)
        .map((image) => ({ key: image.key, embedding: image.embedding! }))}
    />
  );
}
