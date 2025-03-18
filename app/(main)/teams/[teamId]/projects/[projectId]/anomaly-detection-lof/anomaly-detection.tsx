"use client";

import { useState, useEffect } from "react";
import { ImagePreview } from "@/components/image-preview";
import { ImageWithLabel } from "@/lib/db/queries/images";
import { Badge } from "@/components/ui/badge";
import { LOFScoreDistribution } from "./lof-score-chart";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { CodeSnippetDialog } from "@/components/code-snippet-dialog";
import { cn } from "@/lib/utils";
import { localOutlierFactor, type LOFResult } from "@/lib/lof-logic";

export function AnomalyDetectionClient({
  data,
  teamId,
  projectId,
}: {
  data: {
    image: ImageWithLabel;
    url: string;
    embedding: number[];
  }[];
  teamId: string;
  projectId: string;
}) {
  const [k, setK] = useState<number>(5);
  const [threshold, setThreshold] = useState<number>(1.5);
  const [results, setResults] = useState<LOFResult | null>(null);

  // Sort indices by LOF scores in descending order
  const sortIndicesByScore = (indices: number[], scores: number[]) => {
    return [...indices].sort((a, b) => scores[b] - scores[a]);
  };

  const baseURL = typeof window !== 'undefined' ? window.location.origin : '';
  const apiEndpoint = `${baseURL}/api/server-upload?autoLabel=anodet&k=${k}&th=${threshold}`;

  useEffect(() => {
    const lofResults = localOutlierFactor(data.map((item) => item.embedding), k, threshold);
    setResults(lofResults);
  }, [k, threshold]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">Algorithm Parameters</h2>
          <CodeSnippetDialog apiEndpoint={apiEndpoint} projectId={projectId} teamId={teamId} />
          <div className="flex items-center gap-2">
            <Label htmlFor="k-value">k (number of neighbors): {k}</Label>
            <Slider
              id="k-value"
              min={2}
              max={10}
              step={1}
              value={[k]}
              onValueChange={(value) => setK(value[0])}
              className="w-64"
            />
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="threshold-value">Threshold: {threshold}</Label>
            <Slider
              id="threshold-value"
              min={1}
              max={3}
              step={0.01}
              value={[threshold]}
              onValueChange={(value) => setThreshold(value[0])}
              className="w-64"
            />
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold mb-4">
            Anomaly Detection Results
          </h2>
          {results && <LOFScoreDistribution scores={results.lofScores} threshold={threshold} />}
        </div>
      </div>

      <div>

        {results &&
          [results.outliers, results.inliers].map((filteredResults, idx) => (
            <div key={idx} className="col-span-2">
              <h3 className={cn("text-lg font-semibold mb-2", idx === 0 ? "text-red-600" : "text-green-600")}>
                {idx === 0 ? "Outlier" : "Inlier"} Images ({filteredResults.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {sortIndicesByScore(filteredResults, results.lofScores).map((idx) => {
                  const { image, url } = data[idx];
                  return (
                    <div key={image.id} className="relative">
                      <ImagePreview image={image} urlPromise={url} className="w-32" />
                      {image.label && (
                        <Badge
                          variant="outline"
                          className="text-white absolute top-2 right-2"
                          style={{
                            backgroundColor: image.label.color,
                          }}
                        >
                          {image.label.name}
                        </Badge>
                      )}
                      <div className="absolute bottom-2 left-2 bg-black/70 text-white px-2 py-1 rounded text-xs">
                        Score: {results.lofScores[idx].toFixed(2)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        }
      </div>
    </div >
  );
}
