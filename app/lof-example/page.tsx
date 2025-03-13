"use client";

import React, { useState } from "react";
import LOFComponent, {
  localOutlierFactor,
  type Point,
  type LOFResult,
} from "../../lib/lof";

// Sample 2D dataset with outliers
const sampleData: Point[] = [
  [1, 1],
  [1.5, 1.5],
  [1.2, 1.3],
  [1.3, 1.2],
  [1.4, 1.4], // Cluster 1
  [5, 5],
  [5.2, 5.1],
  [5.1, 5.3],
  [5.3, 5.2],
  [5.2, 5.3], // Cluster 2
  [3, 3], // Outlier between clusters
  [10, 10], // Far outlier
  [0, 10], // Another outlier
];

export default function LOFExamplePage() {
  const [k, setK] = useState<number>(5);
  const [threshold, setThreshold] = useState<number>(1.5);
  const [results, setResults] = useState<LOFResult | null>(null);
  const [showScores, setShowScores] = useState<boolean>(false);

  const handleResultsCalculated = (newResults: LOFResult) => {
    setResults(newResults);
  };

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        Local Outlier Factor (LOF) Example
      </h1>

      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Algorithm Parameters</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="k-value" className="block text-sm font-medium mb-1">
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

      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Sample Dataset</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200">
            <thead>
              <tr>
                <th className="py-2 px-4 border-b">Index</th>
                <th className="py-2 px-4 border-b">X</th>
                <th className="py-2 px-4 border-b">Y</th>
                {results && showScores && (
                  <th className="py-2 px-4 border-b">LOF Score</th>
                )}
                {results && (
                  <th className="py-2 px-4 border-b">Classification</th>
                )}
              </tr>
            </thead>
            <tbody>
              {sampleData.map((point, index) => (
                <tr
                  key={index}
                  className={
                    results?.outliers.includes(index)
                      ? "bg-red-100"
                      : results?.inliers.includes(index)
                      ? "bg-green-50"
                      : ""
                  }
                >
                  <td className="py-2 px-4 border-b">{index}</td>
                  <td className="py-2 px-4 border-b">{point[0]}</td>
                  <td className="py-2 px-4 border-b">{point[1]}</td>
                  {results && showScores && (
                    <td className="py-2 px-4 border-b">
                      {results.lofScores[index].toFixed(3)}
                    </td>
                  )}
                  {results && (
                    <td className="py-2 px-4 border-b">
                      {results.outliers.includes(index) ? "Outlier" : "Inlier"}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {results && (
          <div className="mt-4">
            <button
              onClick={() => setShowScores(!showScores)}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              {showScores ? "Hide LOF Scores" : "Show LOF Scores"}
            </button>
          </div>
        )}
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Visualization</h2>
        <div className="border border-gray-200 p-4 h-80 relative">
          {sampleData.map((point, index) => {
            // Scale points to fit in the visualization area
            const x = (point[0] / 10) * 100;
            const y = (point[1] / 10) * 100;

            return (
              <div
                key={index}
                className={`absolute w-4 h-4 rounded-full transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center ${
                  results?.outliers.includes(index)
                    ? "bg-red-500"
                    : "bg-blue-500"
                }`}
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                }}
                title={`Point ${index}: (${point[0]}, ${point[1]})${
                  results
                    ? ` - LOF: ${results.lofScores[index].toFixed(3)}`
                    : ""
                }`}
              >
                <span className="text-white text-xs">{index}</span>
              </div>
            );
          })}
        </div>
      </div>

      <LOFComponent
        data={sampleData}
        k={k}
        threshold={threshold}
        onResultsCalculated={handleResultsCalculated}
      />

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">How LOF Works</h2>
        <div className="prose max-w-none">
          <p>
            The Local Outlier Factor (LOF) algorithm is a density-based method
            for detecting outliers. It works by comparing the local density of a
            point with the local densities of its neighbors.
          </p>
          <ol>
            <li>For each point, find its k-nearest neighbors</li>
            <li>Calculate the reachability distance between points</li>
            <li>Compute the local reachability density (LRD) for each point</li>
            <li>
              Calculate the LOF score as the ratio of a point&apos;s
              neighbors&apos; LRDs to its own LRD
            </li>
            <li>
              Points with high LOF scores (typically &gt; 1) are considered
              outliers
            </li>
          </ol>
          <p>
            In this example, points with LOF scores greater than {threshold} are
            classified as outliers. You can adjust the k value and threshold to
            see how they affect the outlier detection.
          </p>
        </div>
      </div>
    </div>
  );
}
