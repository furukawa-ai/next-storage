import { getImagesForProject } from "@/lib/db/queries/images";
import { TSNEVisualization } from "./tsne";
import { getProjectById } from "@/lib/db/queries/projects";
import { notFound } from "next/navigation";
import { generateDownloadUrl } from "@/lib/s3";

export default async function TSNESPage({
  params,
}: {
  params: Promise<{ teamId: string; projectId: string }>;
}) {
  const { projectId } = await params;
  const project = await getProjectById(parseInt(projectId));
  if (!project) notFound();

  const images = await getImagesForProject(parseInt(projectId));
  const data = await Promise.all(
    images
      .filter((image) => image.embedding)
      .map(async (image) => ({
        image: image,
        url: await generateDownloadUrl(image.key),
        embedding: image.embedding!,
      }))
  );

  return <TSNEVisualization data={data} />;
}
