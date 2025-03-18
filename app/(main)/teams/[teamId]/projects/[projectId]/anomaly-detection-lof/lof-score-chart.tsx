"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface LOFScoreDistributionProps {
  scores: number[];
}

export function LOFScoreDistribution({ scores }: LOFScoreDistributionProps) {
  // Prepare histogram data
  const getHistogramData = (scores: number[]) => {
    const numBins = 20;
    const min = Math.min(...scores);
    const max = Math.max(...scores);
    const binWidth = (max - min) / numBins;

    const bins = Array(numBins)
      .fill(0)
      .map((_, i) => ({
        start: min + i * binWidth,
        end: min + (i + 1) * binWidth,
        count: 0,
      }));

    scores.forEach((score) => {
      const binIndex = Math.min(
        Math.floor((score - min) / binWidth),
        numBins - 1
      );
      bins[binIndex].count++;
    });

    return bins.map((bin) => ({
      range: `${bin.start.toFixed(2)}-${bin.end.toFixed(2)}`,
      count: bin.count,
    }));
  };

  return (
    <div>
      <h3 className="text-lg font-semibold">LOF Scores Distribution</h3>
      <div className="h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={getHistogramData(scores)}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="range"
              label={{
                value: "LOF Score Range",
                position: "bottom",
              }}
            />
            <YAxis
              label={{
                value: "Count",
                angle: -90,
                position: "insideLeft",
              }}
            />
            <Tooltip />
            <Bar dataKey="count" fill="#8884d8" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
