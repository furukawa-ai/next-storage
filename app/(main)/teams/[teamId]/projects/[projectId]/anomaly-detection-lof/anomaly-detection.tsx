"use client";

import LOFComponent from "@/lib/lof-ui";
import { LOFResult } from "@/lib/lof-logic";
import { useState } from "react";
import { ImagePreview } from "@/components/image-preview";
import { ImageWithLabel } from "@/lib/db/queries/images";
import { Badge } from "@/components/ui/badge";
import { LOFScoreDistribution } from "./lof-score-distribution";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getPythonCode, getTypescriptCode, getCurlCode, responseFormatExample } from "./code-snippet";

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


  if (!teamId || !projectId) {
    return <div>Team or project not found</div>;
  }

  // Sort indices by LOF scores in descending order
  const sortIndicesByScore = (indices: number[], scores: number[]) => {
    return [...indices].sort((a, b) => scores[b] - scores[a]);
  };

  const baseURL = typeof window !== 'undefined' ? window.location.origin : '';
  const apiEndpoint = `${baseURL}/api/server-upload?autoLabel=anodet&k=${k}&th=${threshold}`;

  const pythonCode = getPythonCode(apiEndpoint, projectId, teamId);
  const typescriptCode = getTypescriptCode(apiEndpoint, projectId, teamId);
  const curlCode = getCurlCode(apiEndpoint, projectId, teamId);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold mb-4">Algorithm Parameters</h2>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Get Code to Upload with Anomaly Detection</Button>
          </DialogTrigger>
          <DialogContent className="sm:w-full sm:max-w-4xl max-h-[95vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>API Endpoint</DialogTitle>
              <DialogDescription>
                Use this endpoint to upload images with automatic anomaly detection
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4">
              <Tabs defaultValue="python" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="python">Python</TabsTrigger>
                  <TabsTrigger value="typescript">TypeScript</TabsTrigger>
                  <TabsTrigger value="curl">cURL</TabsTrigger>
                </TabsList>
                <TabsContent value="python" className="mt-4">
                  <div className="bg-slate-100 p-4 rounded-md">
                    <pre className="text-sm overflow-x-auto whitespace-pre-wrap break-words">
                      <code>{pythonCode}</code>
                    </pre>
                  </div>
                </TabsContent>
                <TabsContent value="typescript" className="mt-4">
                  <div className="bg-slate-100 p-4 rounded-md">
                    <pre className="text-sm overflow-x-auto whitespace-pre-wrap break-words">
                      <code>{typescriptCode}</code>
                    </pre>
                  </div>
                </TabsContent>
                <TabsContent value="curl" className="mt-4">
                  <div className="bg-slate-100 p-4 rounded-md">
                    <pre className="text-sm overflow-x-auto whitespace-pre-wrap break-words">
                      <code>{curlCode}</code>
                    </pre>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
            <div className="text-sm text-muted-foreground mt-4">
              <p className="font-medium">Response Format:</p>
              <pre className="bg-slate-100 p-2 rounded mt-1 text-xs whitespace-pre-wrap break-words">
                {responseFormatExample}
              </pre>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

      <div>
        <h2 className="text-xl font-semibold mb-4">
          Anomaly Detection Results
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <LOFComponent
            data={data.map((item) => item.embedding)}
            k={k}
            threshold={threshold}
            onResultsCalculated={setResults}
          />
          {results && <LOFScoreDistribution scores={results.lofScores} />}
        </div>
        {results && (
          <>
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-red-600 mb-2">
                Outlier Images ({results.outliers.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {sortIndicesByScore(results.outliers, results.lofScores).map(
                  (outlierIndex) => {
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
                  }
                )}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-green-600 mb-2">
                Normal Images ({results.inliers.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {sortIndicesByScore(results.inliers, results.lofScores).map(
                  (inlierIndex) => {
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
                  }
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
