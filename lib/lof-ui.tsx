import React, { useState, useEffect } from "react";
import { localOutlierFactor, type Point, type LOFResult } from "./lof-logic";


export default function LOFComponent({
    data = [],
    k = 5,
    threshold = 1.5,
    onResultsCalculated,
}: {
    data?: Point[];
    k?: number;
    threshold?: number;
    onResultsCalculated?: (results: LOFResult) => void;
}) {
    const [results, setResults] = useState<LOFResult | null>(null);
    const [isCalculating, setIsCalculating] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (data.length > 0) {
            calculateResults();
        }
    }, [k, threshold]);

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

