"use client";

import { PageShell } from "@/components/page-shell";
import { getProjectById } from "@/lib/db/queries/projects";
import IsolationForestComponent, {
  type Point,
  type IsolationForestResult,
} from "@/lib/isolation-forest";
import { useState, useMemo } from "react";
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

/**
 * Calculate default parameters based on dataset size
 */
const calculateDefaultParams = (datasetSize: number) => {
  let nTrees: number;
  let sampleSize: number;

  if (datasetSize < 100) {
    // Very small dataset: use smaller sample size and more trees
    nTrees = 100;
    sampleSize = Math.min(32, Math.floor(datasetSize * 0.8));
  } else if (datasetSize < 1000) {
    // Small dataset: use more trees and larger sample size for better accuracy
    nTrees = 150;
    sampleSize = Math.min(256, Math.floor(datasetSize * 0.8));
  } else if (datasetSize < 5000) {
    // Medium dataset: balanced approach
    nTrees = 100;
    sampleSize = Math.min(128, Math.floor(datasetSize * 0.8));
  } else {
    // Large dataset: fewer trees and smaller sample size for performance
    nTrees = 75;
    sampleSize = Math.min(64, Math.floor(datasetSize * 0.8));
  }

  return { nTrees, sampleSize };
};

export function AnomalyDetectionISOClient({ project, data }: ClientProps) {
  // Calculate default parameters based on dataset size
  const defaultParams = useMemo(
    () => calculateDefaultParams(data.length),
    [data.length]
  );

  const [nTrees, setNTrees] = useState<number>(defaultParams.nTrees);
  const [sampleSize, setSampleSize] = useState<number>(
    defaultParams.sampleSize
  );
  const [results, setResults] = useState<IsolationForestResult | null>(null);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);

  // Extract points from the data
  const points: Point[] = data.map((item) => item.embedding);

  const handleResultsCalculated = (isoResults: IsolationForestResult) => {
    setResults(isoResults);
    setIsCalculating(false);
  };

  const handleCalculationCancelled = () => {
    setIsCalculating(false);
  };

  const handleStartCalculation = () => {
    setIsCalculating(true);
  };

  // Sort indices by anomaly scores in descending order
  const sortIndicesByScore = (indices: number[], scores: number[]) => {
    return [...indices].sort((a, b) => scores[b] - scores[a]);
  };

  // Calculate slider ranges based on dataset size
  const nTreesRange = {
    min: Math.max(10, Math.floor(data.length / 100)),
    max: Math.min(200, Math.floor(data.length / 10)),
    step: 10,
  };

  const sampleSizeRange = {
    min: Math.max(32, Math.floor(data.length / 50)),
    max: Math.min(512, Math.floor(data.length / 5)),
    step: 32,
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
                  htmlFor="n-trees"
                  className="block text-sm font-medium mb-1"
                >
                  Number of Trees: {nTrees}
                </label>
                <input
                  id="n-trees"
                  type="range"
                  min={nTreesRange.min}
                  max={nTreesRange.max}
                  step={nTreesRange.step}
                  value={nTrees}
                  onChange={(e) => setNTrees(parseInt(e.target.value))}
                  className="w-full"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Recommended: {defaultParams.nTrees} trees
                </p>
              </div>
              <div>
                <label
                  htmlFor="sample-size"
                  className="block text-sm font-medium mb-1"
                >
                  Sample Size: {sampleSize}
                </label>
                <input
                  id="sample-size"
                  type="range"
                  min={sampleSizeRange.min}
                  max={sampleSizeRange.max}
                  step={sampleSizeRange.step}
                  value={sampleSize}
                  onChange={(e) => setSampleSize(parseInt(e.target.value))}
                  className="w-full"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Recommended: {defaultParams.sampleSize} samples
                </p>
              </div>
            </div>
            <div className="mt-4 flex gap-4">
              <button
                onClick={handleStartCalculation}
                disabled={isCalculating || points.length === 0}
                className={`px-4 py-2 rounded ${
                  isCalculating || points.length === 0
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-green-500 hover:bg-green-600 text-white"
                }`}
              >
                Start Calculation
              </button>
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
              <IsolationForestComponent
                data={points}
                nTrees={nTrees}
                sampleSize={sampleSize}
                onResultsCalculated={handleResultsCalculated}
                onCalculationCancelled={handleCalculationCancelled}
              />

              {results && (
                <div className="mt-8">
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-red-600 mb-2">
                      Outlier Images ({results.outliers.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {sortIndicesByScore(results.outliers, results.scores).map(
                        (outlierIndex) => {
                          const item = data[outlierIndex];
                          const score = results.scores[outlierIndex];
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
                        }
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-green-600 mb-2">
                      Normal Images ({results.inliers.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {sortIndicesByScore(results.inliers, results.scores).map(
                        (inlierIndex) => {
                          const item = data[inlierIndex];
                          const score = results.scores[inlierIndex];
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
                        }
                      )}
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
              The Isolation Forest algorithm is used to detect anomalies in your
              image embeddings by:
            </p>
            <ol className="list-decimal list-inside space-y-2">
              <li>
                Building multiple isolation trees using random subsamples of the
                data
              </li>
              <li>
                For each tree, randomly selecting features and split values to
                isolate points
              </li>
              <li>
                Calculating the path length required to isolate each point
              </li>
              <li>
                Computing anomaly scores based on average path lengths across
                all trees
              </li>
              <li>
                Images with high anomaly scores (above 0.5) are considered
                anomalies
              </li>
            </ol>
            <p className="mt-4">
              The algorithm automatically adjusts its parameters based on your
              dataset size:
            </p>
            <ul className="list-disc list-inside space-y-1">
              <li>
                Small datasets (&lt;100 images): More trees (100) and smaller
                sample size (32) for better accuracy
              </li>
              <li>
                Medium datasets (100-1000 images): Balanced approach with 150
                trees and 256 samples
              </li>
              <li>
                Large datasets (&gt;1000 images): Fewer trees (75) and smaller
                sample size (64) for better performance
              </li>
            </ul>
            <p className="mt-4">
              You can adjust these parameters using the sliders above and
              start/stop the calculation as needed.
            </p>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
