"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePreview } from "@/components/image-preview";
import { TSNE } from "./tsne-algorithm";

function Point({ x, y, imageKey }: { x: number; y: number; imageKey: string }) {
  return (
    <div
      className="absolute w-10 h-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer hover:z-10 transition-all hover:scale-110 hover:opacity-30"
      style={{ left: x, top: y }}
    >
      <ImagePreview
        imageKey={imageKey}
        className="w-full h-full rounded-full"
      />
    </div>
  );
}

// スケーリング関数
function scaleLinear(
  value: number,
  domain: [number, number],
  range: [number, number]
): number {
  const domainDiff = domain[1] - domain[0];
  const rangeDiff = range[1] - range[0];
  const scale = rangeDiff / domainDiff;
  return range[0] + (value - domain[0]) * scale;
}

// 軸のティック生成関数
function generateTicks(min: number, max: number, count: number): number[] {
  const step = (max - min) / (count - 1);
  return Array.from({ length: count }, (_, i) => min + step * i);
}

function Axis({
  type,
  domain,
  range,
  ticks = 5,
}: {
  type: "x" | "y";
  domain: [number, number];
  range: [number, number];
  ticks?: number;
}) {
  const tickValues = generateTicks(domain[0], domain[1], ticks);
  const isX = type === "x";

  return (
    <g
      className="axis"
      transform={isX ? `translate(0,${range[1]})` : `translate(${range[0]},0)`}
    >
      <line
        x1={isX ? range[0] : 0}
        y1={isX ? 0 : range[0]}
        x2={isX ? range[1] : 0}
        y2={isX ? 0 : range[1]}
        stroke="black"
        strokeWidth="1"
      />
      {tickValues.map((tick, i) => {
        const pos = scaleLinear(tick, domain, range);
        return (
          <g
            key={i}
            transform={isX ? `translate(${pos},0)` : `translate(0,${pos})`}
          >
            <line
              x1={isX ? 0 : -5}
              y1={isX ? 0 : 0}
              x2={isX ? 0 : 5}
              y2={isX ? 5 : 0}
              stroke="black"
              strokeWidth="1"
            />
            <text
              x={isX ? 0 : -10}
              y={isX ? 20 : 0}
              textAnchor={isX ? "middle" : "end"}
              alignmentBaseline={isX ? "hanging" : "middle"}
              fontSize="12"
            >
              {tick.toFixed(1)}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export function TSNEVisualization({
  data,
}: {
  data: { key: string; embedding: number[] }[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const [tsne, setTsne] = useState<TSNE | null>(null);
  const [iterations, setIterations] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [points, setPoints] = useState<{ x: number; y: number; key: string }[]>(
    []
  );
  const [perplexity, setPerplexity] = useState(20);
  const [epsilon, setEpsilon] = useState(0.5);
  const [scaleRange, setScaleRange] = useState(2);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [error, setError] = useState<string | null>(null);
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Handle zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY;
    const scaleFactor = delta > 0 ? 0.9 : 1.1;
    const newScale = Math.max(0.1, Math.min(5, transform.scale * scaleFactor));

    // Calculate cursor position relative to the container
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const cursorX = e.clientX - rect.left;
    const cursorY = e.clientY - rect.top;

    // Adjust transform to zoom around cursor
    const newX = cursorX - (cursorX - transform.x) * scaleFactor;
    const newY = cursorY - (cursorY - transform.y) * scaleFactor;

    setTransform({
      scale: newScale,
      x: newX,
      y: newY,
    });
  };

  // Handle pan
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX - transform.x,
      y: e.clientY - transform.y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;

    setTransform({
      ...transform,
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Handle mouse leave
  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  // レスポンシブ対応
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        setDimensions({ width, height });
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Initialize t-SNE when data or parameters change
  useEffect(() => {
    if (!data || data.length === 0) return;

    try {
      const tsneInstance = new TSNE({
        perplexity,
        dim: 2,
        epsilon,
      });

      const embeddings = data.map((item) => item.embedding);
      tsneInstance.initDataRaw(embeddings);
      setTsne(tsneInstance);
      setIterations(0);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to initialize t-SNE"
      );
      console.error("Error initializing t-SNE:", err);
    }
  }, [data, perplexity, epsilon]);

  useEffect(() => {
    if (!tsne || !isRunning) return;

    try {
      const margin = { top: 20, right: 20, bottom: 30, left: 40 };
      const { width, height } = dimensions;

      // バッチ更新の実装
      const BATCH_SIZE = 5;
      let frameCount = 0;

      const animate = () => {
        if (!isRunning) return;

        try {
          // 複数ステップをバッチ処理
          for (let i = 0; i < BATCH_SIZE; i++) {
            tsne.step();
            frameCount++;
          }

          setIterations(frameCount);

          // 座標の更新をバッチで行う
          const newPoints = tsne.Y.map((d, i) => ({
            x: scaleLinear(
              d[0],
              [-scaleRange, scaleRange],
              [margin.left, width - margin.right]
            ),
            y: scaleLinear(
              d[1],
              [-scaleRange, scaleRange],
              [height - margin.bottom, margin.top]
            ),
            key: data[i].key,
          }));
          setPoints(newPoints);

          animationFrameRef.current = requestAnimationFrame(animate);
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Error during animation"
          );
          console.error("Error during animation:", err);
          setIsRunning(false);
        }
      };

      // Initialize points
      const initialPoints = tsne.Y.map((d, i) => ({
        x: scaleLinear(
          d[0],
          [-scaleRange, scaleRange],
          [margin.left, width - margin.right]
        ),
        y: scaleLinear(
          d[1],
          [-scaleRange, scaleRange],
          [height - margin.bottom, margin.top]
        ),
        key: data[i].key,
      }));
      setPoints(initialPoints);

      // Start animation
      animationFrameRef.current = requestAnimationFrame(animate);

      // Cleanup
      return () => {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
      };
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error in visualization");
      console.error("Error in visualization:", err);
      setIsRunning(false);
    }
  }, [tsne, isRunning, data, dimensions, scaleRange]);

  const margin = { top: 20, right: 20, bottom: 30, left: 40 };
  const { width, height } = dimensions;

  return (
    <div className="w-full h-full p-4">
      <div className="flex flex-col gap-4 mb-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">t-SNE Visualization</h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">
              Iterations: {iterations}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setIsRunning(!isRunning)}
                className="px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600 transition-colors"
              >
                {isRunning ? "Pause" : "Start"}
              </button>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <label htmlFor="perplexity" className="text-sm font-medium">
              Perplexity:
            </label>
            <input
              id="perplexity"
              type="range"
              min="5"
              max="50"
              step="1"
              value={perplexity}
              onChange={(e) => setPerplexity(Number(e.target.value))}
              className="w-32"
            />
            <span className="text-sm text-gray-500 w-8">{perplexity}</span>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="epsilon" className="text-sm font-medium">
              Epsilon:
            </label>
            <input
              id="epsilon"
              type="range"
              min="0.1"
              max="1"
              step="0.1"
              value={epsilon}
              onChange={(e) => setEpsilon(Number(e.target.value))}
              className="w-32"
            />
            <span className="text-sm text-gray-500 w-8">
              {epsilon.toFixed(1)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="scaleRange" className="text-sm font-medium">
              Scale Range:
            </label>
            <input
              id="scaleRange"
              type="range"
              min="0.5"
              max="10"
              step="0.5"
              value={scaleRange}
              onChange={(e) => setScaleRange(Number(e.target.value))}
              className="w-32"
            />
            <span className="text-sm text-gray-500 w-8">
              {scaleRange.toFixed(1)}
            </span>
          </div>
        </div>
        {error && (
          <div className="text-red-500 text-sm mt-2">Error: {error}</div>
        )}
      </div>
      <div
        ref={containerRef}
        className="relative w-full h-[600px] border rounded-lg overflow-hidden"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
      >
        <svg className="w-full h-full">
          <g
            transform={`translate(${transform.x},${transform.y}) scale(${transform.scale})`}
          >
            <Axis
              type="x"
              domain={[-scaleRange, scaleRange]}
              range={[margin.left, width - margin.right]}
            />
            <Axis
              type="y"
              domain={[-scaleRange, scaleRange]}
              range={[height - margin.bottom, margin.top]}
            />
          </g>
        </svg>
        <div
          className="absolute inset-0"
          style={{
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
            transformOrigin: "0 0",
          }}
        >
          {points.map((point, i) => (
            <Point key={i} x={point.x} y={point.y} imageKey={point.key} />
          ))}
        </div>
      </div>
    </div>
  );
}
