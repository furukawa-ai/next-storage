"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePreview } from "@/components/image-preview";
import { TSNE } from "./tsne-algorithm";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/page-shell";
import { ImageWithLabel } from "@/lib/db/queries/images";

function Point({
  x,
  y,
  image,
  url,
}: {
  x: number;
  y: number;
  image: ImageWithLabel;
  url: string;
}) {
  return (
    <div
      className="absolute w-10 h-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer hover:z-10 transition-all hover:scale-300"
      style={{ left: x, top: y, border: `2px solid ${image.label?.color}` }}
    >
      <ImagePreview image={image} urlPromise={url} />
    </div>
  );
}

// scaling function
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

export function TSNEVisualization({
  data,
}: {
  data: { image: ImageWithLabel; url: string; embedding: number[] }[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const [tsne, setTsne] = useState<TSNE | null>(null);
  const [iterations, setIterations] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [points, setPoints] = useState<
    { x: number; y: number; image: ImageWithLabel }[]
  >([]);
  const [perplexity, setPerplexity] = useState(20);
  const [epsilon, setEpsilon] = useState(0.5);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [error, setError] = useState<string | null>(null);
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY;
    const scaleFactor = delta > 0 ? 0.96 : 1.04;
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
  const handleMouseUp = () => setIsDragging(false);
  const handleMouseLeave = () => setIsDragging(false);

  // for responsive
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        setDimensions({
          width: width,
          height: height,
        });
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

      // batch update implementation
      const BATCH_SIZE = 5;
      let frameCount = 0;

      const animate = () => {
        if (!isRunning) return;

        try {
          // batch processing multiple steps
          for (let i = 0; i < BATCH_SIZE; i++) {
            tsne.step();
            frameCount++;
          }

          setIterations(frameCount);

          // update coordinates in batch
          const newPoints = tsne.Y.map((d, i) => ({
            x: scaleLinear(d[0], [-2, 2], [margin.left, width - margin.right]),
            y: scaleLinear(d[1], [-2, 2], [height - margin.bottom, margin.top]),
            image: data[i].image,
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
        x: scaleLinear(d[0], [-2, 2], [margin.left, width - margin.right]),
        y: scaleLinear(d[1], [-2, 2], [height - margin.bottom, margin.top]),
        image: data[i].image,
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
  }, [tsne, isRunning, data, dimensions]);

  return (
    <PageShell>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">t-SNE Visualization</h2>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Label htmlFor="perplexity">Perplexity:</Label>
            <Slider
              id="perplexity"
              min={5}
              max={50}
              step={1}
              value={[perplexity]}
              onValueChange={(value) => setPerplexity(value[0])}
              className="w-32"
            />
            <span className="text-sm text-gray-500">{perplexity}</span>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="epsilon">Epsilon:</Label>
            <Slider
              id="epsilon"
              min={0.1}
              max={1}
              step={0.1}
              value={[epsilon]}
              onValueChange={(value) => setEpsilon(value[0])}
              className="w-32"
            />
            <span className="text-sm text-gray-500">{epsilon}</span>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <Label>Iterations: {iterations}</Label>
            <Button onClick={() => setIsRunning(!isRunning)}>
              {isRunning ? "Pause" : "Start"}
            </Button>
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
        <div
          className="absolute inset-0"
          style={{
            transform: `translate(${transform.x}px, ${transform.y}px)`,
            transformOrigin: "0 0",
          }}
        >
          {points.map((point, i) => (
            <Point
              key={i}
              x={point.x * transform.scale}
              y={point.y * transform.scale}
              image={point.image}
              url={data[i].url}
            />
          ))}
        </div>
      </div>
    </PageShell>
  );
}
