import React, { useState, useEffect } from "react";

/**
 * Local Outlier Factor (LOF) Algorithm Implementation
 *
 * LOF is an algorithm for identifying density-based local outliers.
 * The idea is to detect outliers by comparing the local density of a point with the local densities of its neighbors.
 * Points that have a substantially lower density than their neighbors are considered outliers.
 */

// Type definitions
type Point = number[];
type DistanceMatrix = number[][];
type KDistances = { distances: number[]; indices: number[] }[];
type ReachabilityDistances = number[][];
type LocalReachabilityDensity = number[];
type LOFResult = {
  lofScores: number[];
  outliers: number[];
  inliers: number[];
};

/**
 * Calculate Euclidean distance between two points
 */
const euclideanDistance = (point1: Point, point2: Point): number => {
  if (point1.length !== point2.length) {
    throw new Error("Points must have the same dimensions");
  }

  return Math.sqrt(
    point1.reduce((sum, value, index) => {
      return sum + Math.pow(value - point2[index], 2);
    }, 0)
  );
};

/**
 * Calculate distance matrix between all points
 */
const calculateDistanceMatrix = (data: Point[]): DistanceMatrix => {
  const n = data.length;
  const distanceMatrix: DistanceMatrix = Array(n)
    .fill(0)
    .map(() => Array(n).fill(0));

  for (let i = 0; i < n; i++) {
    for (let j = i; j < n; j++) {
      const distance = euclideanDistance(data[i], data[j]);
      distanceMatrix[i][j] = distance;
      distanceMatrix[j][i] = distance;
    }
  }

  return distanceMatrix;
};

/**
 * Find k-nearest neighbors for each point
 */
const findKNearestNeighbors = (
  distanceMatrix: DistanceMatrix,
  k: number
): KDistances => {
  const n = distanceMatrix.length;
  const kDistances: KDistances = [];

  for (let i = 0; i < n; i++) {
    // Create array of [distance, index] pairs
    const distances = distanceMatrix[i].map((dist, idx) => [dist, idx]);

    // Sort by distance (excluding the point itself which has distance 0)
    distances.sort((a, b) => a[0] - b[0]);

    // Skip the first element (distance to itself = 0) and take the next k elements
    const kNearest = distances.slice(1, k + 1);

    kDistances.push({
      distances: kNearest.map((d) => d[0] as number),
      indices: kNearest.map((d) => d[1] as number),
    });
  }

  return kDistances;
};

/**
 * Calculate reachability distance for each point
 */
const calculateReachabilityDistances = (
  distanceMatrix: DistanceMatrix,
  kDistances: KDistances
): ReachabilityDistances => {
  const n = distanceMatrix.length;
  const reachabilityDistances: ReachabilityDistances = Array(n)
    .fill(0)
    .map(() => Array(n).fill(0));

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i !== j) {
        // k-distance of j is the distance to its k-th nearest neighbor
        const kDistance =
          kDistances[j].distances[kDistances[j].distances.length - 1];
        // Reachability distance is the max of the k-distance of j and the actual distance
        reachabilityDistances[i][j] = Math.max(kDistance, distanceMatrix[i][j]);
      }
    }
  }

  return reachabilityDistances;
};

/**
 * Calculate local reachability density for each point
 */
const calculateLocalReachabilityDensity = (
  reachabilityDistances: ReachabilityDistances,
  kDistances: KDistances
): LocalReachabilityDensity => {
  const n = reachabilityDistances.length;
  const lrd: LocalReachabilityDensity = Array(n).fill(0);

  for (let i = 0; i < n; i++) {
    const neighbors = kDistances[i].indices;
    const sum = neighbors.reduce((acc, neighborIdx) => {
      return acc + reachabilityDistances[i][neighborIdx];
    }, 0);

    // LRD is the inverse of the average reachability distance
    lrd[i] = neighbors.length / sum;
  }

  return lrd;
};

/**
 * Calculate LOF scores for each point
 */
const calculateLOF = (
  lrd: LocalReachabilityDensity,
  kDistances: KDistances
): number[] => {
  const n = lrd.length;
  const lofScores: number[] = Array(n).fill(0);

  for (let i = 0; i < n; i++) {
    const neighbors = kDistances[i].indices;
    const sum = neighbors.reduce((acc, neighborIdx) => {
      return acc + lrd[neighborIdx] / lrd[i];
    }, 0);

    // LOF is the average ratio of the LRD of neighbors to the LRD of the point
    lofScores[i] = sum / neighbors.length;
  }

  return lofScores;
};

/**
 * Identify outliers based on LOF scores and a threshold
 */
const identifyOutliers = (
  lofScores: number[],
  threshold: number
): { outliers: number[]; inliers: number[] } => {
  const outliers: number[] = [];
  const inliers: number[] = [];

  lofScores.forEach((score, index) => {
    if (score > threshold) {
      outliers.push(index);
    } else {
      inliers.push(index);
    }
  });

  return { outliers, inliers };
};

/**
 * Main LOF algorithm function
 */
const localOutlierFactor = (
  data: Point[],
  k: number,
  threshold: number
): LOFResult => {
  // Step 1: Calculate distance matrix
  const distanceMatrix = calculateDistanceMatrix(data);

  // Step 2: Find k-nearest neighbors
  const kDistances = findKNearestNeighbors(distanceMatrix, k);

  // Step 3: Calculate reachability distances
  const reachabilityDistances = calculateReachabilityDistances(
    distanceMatrix,
    kDistances
  );

  // Step 4: Calculate local reachability density
  const lrd = calculateLocalReachabilityDensity(
    reachabilityDistances,
    kDistances
  );

  // Step 5: Calculate LOF scores
  const lofScores = calculateLOF(lrd, kDistances);

  // Step 6: Identify outliers
  const { outliers, inliers } = identifyOutliers(lofScores, threshold);

  return { lofScores, outliers, inliers };
};

interface LOFComponentProps {
  data?: Point[];
  k?: number;
  threshold?: number;
  onResultsCalculated?: (results: LOFResult) => void;
}

const LOFComponent: React.FC<LOFComponentProps> = ({
  data = [],
  k = 5,
  threshold = 1.5,
  onResultsCalculated,
}) => {
  const [results, setResults] = useState<LOFResult | null>(null);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (data.length > 0) {
      calculateResults();
    }
  }, [data, k, threshold]);

  const calculateResults = () => {
    setIsCalculating(true);
    setError(null);

    try {
      // Validate inputs
      if (data.length === 0) {
        throw new Error("No data provided");
      }

      if (k >= data.length) {
        throw new Error(
          `k (${k}) must be less than the number of data points (${data.length})`
        );
      }

      // Calculate LOF
      const lofResults = localOutlierFactor(data, k, threshold);
      setResults(lofResults);

      // Call callback if provided
      if (onResultsCalculated) {
        onResultsCalculated(lofResults);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unknown error occurred"
      );
      setResults(null);
    } finally {
      setIsCalculating(false);
    }
  };

  return (
    <div className="lof-container">
      {isCalculating && <p>Calculating LOF scores...</p>}

      {error && (
        <div className="error-message">
          <p>Error: {error}</p>
        </div>
      )}

      {results && (
        <div className="lof-results">
          <h3>LOF Results</h3>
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

export default LOFComponent;
export { localOutlierFactor, type Point, type LOFResult };
