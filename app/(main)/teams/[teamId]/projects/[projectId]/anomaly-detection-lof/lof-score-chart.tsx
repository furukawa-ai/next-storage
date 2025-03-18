"use client";

import { Bar, BarChart, CartesianGrid, Tooltip, XAxis } from "recharts";
import { ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const chartConfig = {
  pass: {
    label: "Pass",
    color: "var(--primary)",
    // color: "var(--chart-1)",
  },
  fail: {
    label: "Fail",
    color: "var(--destructive)",
    // color: "var(--chart-2)",
  },
} satisfies ChartConfig


export function LOFScoreDistribution({ scores, threshold = 1.1, numBins = 15 }: {
  scores: number[];
  threshold: number;
  numBins?: number;
}) {
  // Prepare histogram data
  const getHistogramData = (scores: number[]) => {
    const min = Math.min(...scores);
    const max = Math.max(...scores);
    const binWidth = (max - min) / numBins;

    const bins = Array(numBins)
      .fill(0)
      .map((_, i) => ({
        start: min + i * binWidth,
        end: min + (i + 1) * binWidth,
        pass: 0,
        fail: 0,
      }));

    scores.forEach((score) => {
      const binIndex = Math.min(Math.floor((score - min) / binWidth), numBins - 1);
      score < threshold ? bins[binIndex].pass++ : bins[binIndex].fail++;
    });

    return bins.map((bin) => ({
      minRange: `≥ ${bin.start.toFixed(2)}`,
      pass: bin.pass,
      fail: bin.fail,
    }));
  };

  const chartData = getHistogramData(scores);

  return (
    <div>
      <h3 className="text-lg font-semibold">LOF Scores Distribution</h3>
      <ChartContainer config={chartConfig} className="h-[200px] w-full">
        <BarChart accessibilityLayer data={chartData}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="minRange"
            tickLine={false}
            tickMargin={10}
            axisLine={false}
          />
          <Tooltip />
          <ChartTooltip content={<ChartTooltipContent />} />
          <ChartLegend content={<ChartLegendContent />} />
          <Bar dataKey="pass" fill="var(--color-pass)" stackId="a" radius={[4, 4, 0, 0]} />
          <Bar dataKey="fail" fill="var(--color-fail)" stackId="a" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
