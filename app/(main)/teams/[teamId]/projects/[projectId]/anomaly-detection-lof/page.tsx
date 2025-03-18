import { getProjectById } from "@/lib/db/queries/projects";
import { getImagesForProject } from "@/lib/db/queries/images";
import { notFound } from "next/navigation";
import { AnomalyDetectionClient } from "./anomaly-detection";
import { generateDownloadUrl } from "@/lib/s3";
import { PageShell } from "@/components/page-shell";

interface Props {
  params: Promise<{ teamId: string; projectId: string }>;
}

export default async function AnomalyDetectionPage({ params }: Props) {
  const { projectId, teamId } = await params;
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
  return (
    <PageShell>
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Anomaly Detection</h1>
      </div>
      <AnomalyDetectionClient data={data} teamId={teamId} projectId={projectId} />
    </PageShell>
  );
}


