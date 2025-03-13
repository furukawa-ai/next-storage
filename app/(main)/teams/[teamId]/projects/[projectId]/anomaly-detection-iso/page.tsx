import { getProjectById } from "@/lib/db/queries/projects";
import { getImagesForProject } from "@/lib/db/queries/images";
import { notFound } from "next/navigation";
import { AnomalyDetectionISOClient } from "./anomaly-detection-iso";
import { generateDownloadUrl } from "@/lib/s3";

interface Props {
  params: Promise<{ teamId: string; projectId: string }>;
}

export default async function AnomalyDetectionPage({ params }: Props) {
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
  return <AnomalyDetectionISOClient project={project} data={data} />;
}
