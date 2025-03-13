"use client";

import { PageShell } from "@/components/page-shell";
import { getProjectById } from "@/lib/db/queries/projects";
import LOFComponent, { type Point, type LOFResult } from "@/lib/lof";
import { useState } from "react";
import { ImagePreview } from "@/components/image-preview";
import { ImageWithLabel } from "@/lib/db/queries/images";
import { Badge } from "@/components/ui/badge";

interface DataItem {
  image: ImageWithLabel;
  url: string;
  embedding: number[];
}

interface ClientProps {
  project: NonNullable<Awaited<ReturnType<typeof getProjectById>>>;
  data: DataItem[];
}

export function AnomalyDetectionClient({ project, data }: ClientProps) {
  const [k, setK] = useState<number>(5);
  const [threshold, setThreshold] = useState<number>(1.5);
  const [results, setResults] = useState<LOFResult | null>(null);

  // Extract points from the data
  const points: Point[] = data.map((item) => item.embedding);

  const handleResultsCalculated = (lofResults: LOFResult) => {
    setResults(lofResults);
  };

  // Sort indices by LOF scores in descending order
  const sortIndicesByScore = (indices: number[], scores: number[]) => {
    return [...indices].sort((a, b) => scores[b] - scores[a]);
  };

  return (
    <PageShell>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Anomaly Detection</h1>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-4">Algorithm Parameters</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="k-value"
                  className="block text-sm font-medium mb-1"
                >
                  k (number of neighbors): {k}
                </label>
                <input
                  id="k-value"
                  type="range"
                  min="2"
                  max="10"
                  value={k}
                  onChange={(e) => setK(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label
                  htmlFor="threshold-value"
                  className="block text-sm font-medium mb-1"
                >
                  Threshold: {threshold}
                </label>
                <input
                  id="threshold-value"
                  type="range"
                  min="1"
                  max="3"
                  step="0.1"
                  value={threshold}
                  onChange={(e) => setThreshold(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {points.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">
                No images with embeddings found. Please add images with
                embeddings to detect anomalies.
              </p>
            </div>
          ) : (
            <div>
              <h2 className="text-xl font-semibold mb-4">
                Anomaly Detection Results
              </h2>
              <LOFComponent
                data={points}
                k={k}
                threshold={threshold}
                onResultsCalculated={handleResultsCalculated}
              />

              {results && (
                <div className="mt-8">
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-red-600 mb-2">
                      Outlier Images ({results.outliers.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {sortIndicesByScore(
                        results.outliers,
                        results.lofScores
                      ).map((outlierIndex) => {
                        const item = data[outlierIndex];
                        const score = results.lofScores[outlierIndex];
                        return (
                          <div key={item.image.id} className="relative">
                            <ImagePreview
                              image={item.image}
                              urlPromise={item.url}
                              className="w-32"
                            />
                            {"label" in item.image && item.image.label && (
                              <Badge
                                variant="outline"
                                className="text-white absolute top-2 right-2"
                                style={{
                                  backgroundColor: item.image.label.color,
                                }}
                              >
                                {item.image.label.name}
                              </Badge>
                            )}
                            <div className="absolute bottom-2 left-2 bg-black/70 text-white px-2 py-1 rounded text-xs">
                              Score: {score.toFixed(2)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-green-600 mb-2">
                      Normal Images ({results.inliers.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {sortIndicesByScore(
                        results.inliers,
                        results.lofScores
                      ).map((inlierIndex) => {
                        const item = data[inlierIndex];
                        const score = results.lofScores[inlierIndex];
                        return (
                          <div key={item.image.id} className="relative">
                            <ImagePreview
                              image={item.image}
                              urlPromise={item.url}
                              className="w-32"
                            />
                            {"label" in item.image && item.image.label && (
                              <Badge
                                variant="outline"
                                className="text-white absolute top-2 right-2"
                                style={{
                                  backgroundColor: item.image.label.color,
                                }}
                              >
                                {item.image.label.name}
                              </Badge>
                            )}

                            <div className="absolute bottom-2 left-2 bg-black/70 text-white px-2 py-1 rounded text-xs">
                              Score: {score.toFixed(2)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">How it Works</h2>
          <div className="prose max-w-none">
            <p>
              The Local Outlier Factor (LOF) algorithm is used to detect
              anomalies in your image embeddings by:
            </p>
            <ol className="list-decimal list-inside space-y-2">
              <li>
                Comparing each image&apos;s embedding with its k-nearest
                neighbors
              </li>
              <li>
                Calculating the local density of each point in the embedding
                space
              </li>
              <li>
                Identifying images that have significantly different densities
                from their neighbors
              </li>
              <li>
                Images with high LOF scores (above the threshold) are considered
                anomalies
              </li>
            </ol>
            <p className="mt-4">
              Adjust the k value and threshold parameters to fine-tune the
              anomaly detection sensitivity.
            </p>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
