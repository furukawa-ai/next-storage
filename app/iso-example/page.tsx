"use client";

import React, { useState } from "react";
import IsolationForestComponent, {
  type Point,
  type IsolationForestResult,
} from "../../lib/isolation-forest";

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

export default function IsolationForestExamplePage() {
  const [nTrees, setNTrees] = useState<number>(100);
  const [sampleSize, setSampleSize] = useState<number>(256);
  const [results, setResults] = useState<IsolationForestResult | null>(null);
  const [showScores, setShowScores] = useState<boolean>(false);

  const handleResultsCalculated = (newResults: IsolationForestResult) => {
    setResults(newResults);
  };

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Isolation Forest Example</h1>

      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Algorithm Parameters</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="n-trees" className="block text-sm font-medium mb-1">
              Number of Trees: {nTrees}
            </label>
            <input
              id="n-trees"
              type="range"
              min="10"
              max="200"
              step="10"
              value={nTrees}
              onChange={(e) => setNTrees(parseInt(e.target.value))}
              className="w-full"
            />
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
              min="32"
              max="512"
              step="32"
              value={sampleSize}
              onChange={(e) => setSampleSize(parseInt(e.target.value))}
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
                  <th className="py-2 px-4 border-b">Anomaly Score</th>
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
                      {results.scores[index].toFixed(3)}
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
              {showScores ? "Hide Anomaly Scores" : "Show Anomaly Scores"}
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
                  results ? ` - Score: ${results.scores[index].toFixed(3)}` : ""
                }`}
              >
                <span className="text-white text-xs">{index}</span>
              </div>
            );
          })}
        </div>
      </div>

      <IsolationForestComponent
        data={sampleData}
        nTrees={nTrees}
        sampleSize={sampleSize}
        onResultsCalculated={handleResultsCalculated}
      />

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">
          How Isolation Forest Works
        </h2>
        <div className="prose max-w-none">
          <p>
            The Isolation Forest algorithm is an unsupervised learning method
            for detecting outliers. It works by randomly selecting features and
            then randomly selecting a split value between the maximum and
            minimum values of the selected feature.
          </p>
          <ol>
            <li>
              Build multiple isolation trees using random subsamples of the data
            </li>
            <li>For each tree, randomly select features and split values</li>
            <li>Calculate the path length to isolate each point</li>
            <li>Compute anomaly scores based on average path lengths</li>
            <li>Points with high anomaly scores are considered outliers</li>
          </ol>
          <p>
            In this example, points with anomaly scores greater than 0.5 are
            classified as outliers. You can adjust the number of trees and
            sample size to see how they affect the outlier detection.
          </p>
        </div>
      </div>
    </div>
  );
}
