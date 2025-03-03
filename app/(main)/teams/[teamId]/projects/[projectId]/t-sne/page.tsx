import { notFound } from "next/navigation";
import { getImagesForProject } from "@/lib/db/queries/images";
import { TSNE } from "./tsne";
import { getProjectById } from "@/lib/db/queries/projects";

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
    <TSNE
      data={images
        .filter((image) => image.embedding)
        .map((image) => ({ key: image.key, embedding: image.embedding! }))}
    />
  );
}
