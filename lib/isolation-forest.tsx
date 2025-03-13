import React, { useState, useEffect, useRef } from "react";

/**
 * Isolation Forest Algorithm Implementation
 *
 * Isolation Forest is an algorithm for identifying outliers in a dataset.
 * It works by randomly selecting features and then randomly selecting a split value
 * between the maximum and minimum values of the selected feature.
 * The number of splits required to isolate a sample is equivalent to the path length
 * from the root node to the terminating node.
 */

// Type definitions
export type Point = number[];
type TreeNode = {
  feature: number;
  threshold: number;
  left: TreeNode | null;
  right: TreeNode | null;
  size: number;
};
type Forest = TreeNode[];
type IsolationForestResult = {
  scores: number[];
  outliers: number[];
  inliers: number[];
};

/**
 * Build a single isolation tree
 */
const buildIsolationTree = (
  data: Point[],
  maxHeight: number,
  currentHeight: number = 0,
  signal?: AbortSignal
): TreeNode | null => {
  if (data.length <= 1 || currentHeight >= maxHeight) {
    return null;
  }

  // Check for cancellation
  if (signal?.aborted) {
    throw new Error("Calculation cancelled");
  }

  const nFeatures = data[0].length;
  const feature = Math.floor(Math.random() * nFeatures);

  // Find min and max values for the selected feature
  const featureValues = data.map((point) => point[feature]);
  const minVal = Math.min(...featureValues);
  const maxVal = Math.max(...featureValues);

  // Randomly select a split value
  const threshold = minVal + Math.random() * (maxVal - minVal);

  // Split data based on the threshold
  const leftData = data.filter((point) => point[feature] < threshold);
  const rightData = data.filter((point) => point[feature] >= threshold);

  return {
    feature,
    threshold,
    left: buildIsolationTree(leftData, maxHeight, currentHeight + 1, signal),
    right: buildIsolationTree(rightData, maxHeight, currentHeight + 1, signal),
    size: data.length,
  };
};

/**
 * Calculate path length to isolate a point
 */
const pathLength = (point: Point, tree: TreeNode | null): number => {
  if (!tree) return 0;

  const feature = tree.feature;
  const threshold = tree.threshold;

  if (point[feature] < threshold) {
    return 1 + pathLength(point, tree.left);
  } else {
    return 1 + pathLength(point, tree.right);
  }
};

/**
 * Calculate average path length for a given size
 */
const averagePathLength = (size: number): number => {
  if (size <= 1) return 0;
  return 2 * (Math.log(size - 1) + 0.5772156649) - (2 * (size - 1)) / size;
};

/**
 * Main Isolation Forest algorithm
 */
const isolationForest = (
  data: Point[],
  nTrees: number = 100,
  sampleSize: number = 256,
  signal?: AbortSignal
): IsolationForestResult => {
  const forest: Forest = [];
  const nPoints = data.length;

  // Build forest
  for (let i = 0; i < nTrees; i++) {
    // Check for cancellation
    if (signal?.aborted) {
      throw new Error("Calculation cancelled");
    }

    // Randomly sample data points
    const sample = [...data]
      .sort(() => Math.random() - 0.5)
      .slice(0, sampleSize);

    // Calculate max height based on sample size
    const maxHeight = Math.ceil(Math.log2(sampleSize));

    // Build tree
    const tree = buildIsolationTree(sample, maxHeight, 0, signal);
    if (tree) {
      forest.push(tree);
    }
  }

  // Calculate anomaly scores
  const scores: number[] = [];
  for (let i = 0; i < nPoints; i++) {
    // Check for cancellation
    if (signal?.aborted) {
      throw new Error("Calculation cancelled");
    }

    const point = data[i];
    let totalPathLength = 0;

    // Calculate average path length across all trees
    for (const tree of forest) {
      totalPathLength += pathLength(point, tree);
    }

    const avgPathLength = totalPathLength / forest.length;
    const expectedPathLength = averagePathLength(sampleSize);

    // Calculate anomaly score
    const score = Math.pow(2, -avgPathLength / expectedPathLength);
    scores.push(score);
  }

  // Determine outliers based on scores
  const threshold = 0.5; // Typical threshold for anomaly scores
  const outliers: number[] = [];
  const inliers: number[] = [];

  scores.forEach((score, index) => {
    if (score > threshold) {
      outliers.push(index);
    } else {
      inliers.push(index);
    }
  });

  return { scores, outliers, inliers };
};

interface IsolationForestComponentProps {
  data?: Point[];
  nTrees?: number;
  sampleSize?: number;
  onResultsCalculated?: (results: IsolationForestResult) => void;
  onCalculationCancelled?: () => void;
}

const IsolationForestComponent: React.FC<IsolationForestComponentProps> = ({
  data = [],
  nTrees = 100,
  sampleSize = 256,
  onResultsCalculated,
  onCalculationCancelled,
}) => {
  const [results, setResults] = useState<IsolationForestResult | null>(null);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (data.length > 0) {
      calculateResults();
    }

    // Cleanup function to cancel any ongoing calculation
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [data, nTrees, sampleSize]);

  const calculateResults = () => {
    setIsCalculating(true);
    setError(null);

    // Create new AbortController for this calculation
    abortControllerRef.current = new AbortController();

    try {
      // Validate inputs
      if (data.length === 0) {
        throw new Error("No data provided");
      }

      if (sampleSize > data.length) {
        throw new Error(
          `Sample size (${sampleSize}) must be less than or equal to the number of data points (${data.length})`
        );
      }

      // Calculate Isolation Forest
      const isoResults = isolationForest(
        data,
        nTrees,
        sampleSize,
        abortControllerRef.current.signal
      );
      setResults(isoResults);

      // Call callback if provided
      if (onResultsCalculated) {
        onResultsCalculated(isoResults);
      }
    } catch (err) {
      if (err instanceof Error && err.message === "Calculation cancelled") {
        setError("Calculation was cancelled");
        if (onCalculationCancelled) {
          onCalculationCancelled();
        }
      } else {
        setError(
          err instanceof Error ? err.message : "An unknown error occurred"
        );
      }
      setResults(null);
    } finally {
      setIsCalculating(false);
      abortControllerRef.current = null;
    }
  };

  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  return (
    <div className="iso-forest-container">
      {isCalculating && (
        <div className="flex items-center gap-4">
          <p>Calculating Isolation Forest scores...</p>
          <button
            onClick={handleCancel}
            className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
          >
            Cancel
          </button>
        </div>
      )}

      {error && (
        <div className="error-message">
          <p>Error: {error}</p>
        </div>
      )}

      {results && (
        <div className="iso-forest-results">
          <h3>Isolation Forest Results</h3>
          <p>
            Found {results.outliers.length} outliers out of {data.length}{" "}
            points.
          </p>

          {results.outliers.length > 0 && (
            <div>
              <h4>Outlier Indices:</h4>
              <p>{results.outliers.join(", ")}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default IsolationForestComponent;
export { isolationForest, type IsolationForestResult };
