import { getImagesForProject } from "@/lib/db/queries/images";
import { TSNEVisualization } from "./tsne";
import { getProjectById } from "@/lib/db/queries/projects";
import { notFound } from "next/navigation";
import { generateDownloadUrl } from "@/lib/s3";
import { parseSearchParams } from "@/lib/url-state";
export default async function TSNESPage({
  params,
  searchParams,
}: {
  params: Promise<{ teamId: string; projectId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { projectId } = await params;
  const { limit } = parseSearchParams(await searchParams);

  const project = await getProjectById(parseInt(projectId));
  if (!project) notFound();

  const images = await getImagesForProject(parseInt(projectId), limit);
  console.log("images", images.length);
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
