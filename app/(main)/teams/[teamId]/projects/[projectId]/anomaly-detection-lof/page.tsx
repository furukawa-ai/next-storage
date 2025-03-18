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
      <HowItWorks />
    </PageShell>
  );
}

function HowItWorks() {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-4">How it Works</h2>
      <div className="prose max-w-none">
        <p>
          The Local Outlier Factor (LOF) algorithm is used to detect anomalies
          in your image embeddings by:
        </p>
        <ol className="list-decimal list-inside space-y-2">
          <li>
            Comparing each image&apos;s embedding with its k-nearest neighbors
          </li>
          <li>
            Calculating the local density of each point in the embedding space
          </li>
          <li>
            Identifying images that have significantly different densities from
            their neighbors
          </li>
          <li>
            Images with high LOF scores (above the threshold) are considered
            anomalies
          </li>
        </ol>
        <p className="mt-4">
          Adjust the k value and threshold parameters to fine-tune the anomaly
          detection sensitivity.
        </p>
      </div>
    </div>
  );
}
