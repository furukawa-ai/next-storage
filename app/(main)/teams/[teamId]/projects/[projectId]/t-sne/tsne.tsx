"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePreview } from "@/components/image-preview";

// t-SNEアルゴリズムの実装に必要なユーティリティ関数群

/**
 * 指定された長さの0で初期化されたFloat64Arrayを作成する
 * @param n 配列の長さ
 * @returns 0で初期化されたFloat64Array
 */
const zeros = (n: number): Float64Array => new Float64Array(n);

/**
 * ガウス分布（正規分布）に従う乱数を生成する
 * Box-Muller変換を使用して実装
 * @returns ガウス分布に従う乱数を生成する関数
 */
const gaussRandom = () => {
  let return_v = false;
  let v_val = 0.0;
  const _gaussRandom = () => {
    if (return_v) {
      return_v = false;
      return v_val;
    }
    const u = 2 * Math.random() - 1;
    const v = 2 * Math.random() - 1;
    const r = u * u + v * v;
    if (r === 0 || r > 1) return _gaussRandom();
    const c = Math.sqrt((-2 * Math.log(r)) / r);
    v_val = v * c;
    return_v = true;
    return u * c;
  };
  return _gaussRandom();
};

/**
 * 正規分布に従う乱数を生成する
 * @param mu 平均値
 * @param std 標準偏差
 * @returns 正規分布に従う乱数
 */
const randn = (mu: number, std: number) => mu + gaussRandom() * std;

/**
 * 2次元の正規分布に従う乱数行列を生成する
 * @param n 行数
 * @param d 列数
 * @param s オプション：特定の値で初期化する場合の値
 * @returns 2次元の乱数行列
 */
const randn2d = (n: number, d: number, s?: number) => {
  const x: number[][] = [];
  for (let i = 0; i < n; i++) {
    const xhere: number[] = [];
    for (let j = 0; j < d; j++) {
      xhere.push(s ?? randn(0.0, 0.1));
    }
    x.push(xhere);
  }
  return x;
};

/**
 * 2つのベクトル間のユークリッド距離の2乗を計算する
 * @param x1 第1のベクトル
 * @param x2 第2のベクトル
 * @returns ユークリッド距離の2乗
 */
const L2 = (x1: number[], x2: number[]) => {
  let d = 0;
  for (let i = 0; i < x1.length; i++) {
    const diff = x1[i] - x2[i];
    d += diff * diff;
  }
  return d;
};

/**
 * データ行列から距離行列を計算する
 * @param X 入力データ行列
 * @returns 距離行列（Float64Array形式）
 */
const xtod = (X: number[][]) => {
  const N = X.length;
  const dist = zeros(N * N);
  // 対称行列として距離を計算
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      const d = L2(X[i], X[j]);
      dist[i * N + j] = d;
      dist[j * N + i] = d;
    }
  }
  return dist;
};

/**
 * 距離行列から確率行列を計算する
 * 二分探索を使用してperplexityに基づく適切な確率を求める
 * @param D 距離行列
 * @param perplexity 目標とするperplexity値
 * @param tol 許容誤差
 * @returns 確率行列
 */
const d2p = (D: Float64Array, perplexity: number, tol: number) => {
  const Nf = Math.sqrt(D.length);
  const N = Math.floor(Nf);
  if (N !== Nf) throw new Error("D should have square number of elements.");
  const Htarget = Math.log(perplexity);
  const P = zeros(N * N);
  const prow = zeros(N);

  // 各点について二分探索で適切な確率を計算
  for (let i = 0; i < N; i++) {
    let betamin = -Infinity;
    let betamax = Infinity;
    let beta = 1;
    let done = false;
    let maxtries = 50;
    let num = 0;

    while (!done) {
      // 現在のbeta値で確率を計算
      let psum = 0.0;
      for (let j = 0; j < N; j++) {
        let pj = Math.exp(-D[i * N + j] * beta);
        if (i === j) pj = 0;
        prow[j] = pj;
        psum += pj;
      }

      // エントロピーを計算
      let Hhere = 0.0;
      for (let j = 0; j < N; j++) {
        let pj = psum === 0 ? 0 : prow[j] / psum;
        prow[j] = pj;
        if (pj > 1e-7) Hhere -= pj * Math.log(pj);
      }

      // 二分探索で適切なbeta値を探索
      if (Hhere > Htarget) {
        betamin = beta;
        beta = betamax === Infinity ? beta * 2 : (beta + betamax) / 2;
      } else {
        betamax = beta;
        beta = betamin === -Infinity ? beta / 2 : (beta + betamin) / 2;
      }

      num++;
      if (Math.abs(Hhere - Htarget) < tol) done = true;
      if (num >= maxtries) done = true;
    }

    // 計算された確率を保存
    for (let j = 0; j < N; j++) {
      P[i * N + j] = prow[j];
    }
  }

  // 対称化と正規化
  const Pout = zeros(N * N);
  const N2 = N * 2;
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      Pout[i * N + j] = Math.max((P[i * N + j] + P[j * N + i]) / N2, 1e-100);
    }
  }

  return Pout;
};

// 符号関数の実装
const sign = (x: number) => (x > 0 ? 1 : x < 0 ? -1 : 0);

/**
 * t-SNEアルゴリズムのメインクラス
 * 高次元データを2次元空間に埋め込む
 */
class tSNE {
  perplexity: number; // 近傍の数を制御するパラメータ
  dim: number; // 出力次元数（通常は2）
  epsilon: number; // 学習率
  iter: number; // 現在のイテレーション数
  N: number = 0; // データポイントの数
  P: Float64Array = new Float64Array(0); // 入力空間の確率行列
  Y: number[][] = []; // 出力空間の座標
  gains: number[][] = []; // 適応的な学習率のゲイン
  ystep: number[][] = []; // 更新ステップ

  constructor(
    opt: { perplexity?: number; dim?: number; epsilon?: number } = {}
  ) {
    this.perplexity = opt.perplexity ?? 30;
    this.dim = opt.dim ?? 2;
    this.epsilon = opt.epsilon ?? 0.5;
    this.iter = 0;
  }

  /**
   * 入力データを初期化する
   * @param X 高次元の入力データ
   */
  initDataRaw(X: number[][]) {
    if (!X.length || !X[0].length) throw new Error("Invalid input data");
    const dists = xtod(X);
    this.P = d2p(dists, this.perplexity, 1e-4);
    this.N = X.length;
    this.initSolution();
  }

  /**
   * 出力空間の初期解を生成する
   */
  initSolution() {
    this.Y = randn2d(this.N, this.dim);
    this.gains = randn2d(this.N, this.dim, 1.0);
    this.ystep = randn2d(this.N, this.dim, 0.0);
    this.iter = 0;
  }

  /**
   * t-SNEの1ステップを実行する
   * @returns 現在のコスト値
   */
  step() {
    this.iter += 1;
    const N = this.N;

    // 勾配とコストを計算
    const cg = this.costGrad(this.Y);
    const cost = cg.cost;
    const grad = cg.grad;

    // モーメンタムと適応的な学習率を使用して更新
    const ymean = zeros(this.dim);
    for (let i = 0; i < N; i++) {
      for (let d = 0; d < this.dim; d++) {
        const gid = grad[i][d];
        const sid = this.ystep[i][d];
        const gainid = this.gains[i][d];

        // 適応的な学習率の更新
        let newgain = sign(gid) === sign(sid) ? gainid * 0.8 : gainid + 0.2;
        if (newgain < 0.01) newgain = 0.01;
        this.gains[i][d] = newgain;

        // モーメンタムの更新（イテレーション数に応じて変化）
        const momval = this.iter < 250 ? 0.5 : 0.8;
        const newsid = momval * sid - this.epsilon * newgain * grad[i][d];
        this.ystep[i][d] = newsid;

        // 座標の更新
        this.Y[i][d] += newsid;
        ymean[d] += this.Y[i][d];
      }
    }

    // 平均を0に正規化
    for (let i = 0; i < N; i++) {
      for (let d = 0; d < this.dim; d++) {
        this.Y[i][d] -= ymean[d] / N;
      }
    }

    return cost;
  }

  /**
   * コストと勾配を計算する
   * @param Y 現在の出力座標
   * @returns コストと勾配
   */
  costGrad(Y: number[][]) {
    const N = this.N;
    const dim = this.dim;
    const P = this.P;

    // 初期のイテレーションではより強い引力を適用
    const pmul = this.iter < 100 ? 4 : 1;

    // 出力空間での距離行列を計算
    const Qu = zeros(N * N);
    let qsum = 0.0;
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        let dsum = 0.0;
        for (let d = 0; d < dim; d++) {
          const dhere = Y[i][d] - Y[j][d];
          dsum += dhere * dhere;
        }
        const qu = 1.0 / (1.0 + dsum);
        Qu[i * N + j] = qu;
        Qu[j * N + i] = qu;
        qsum += 2 * qu;
      }
    }

    // 確率行列の正規化
    const NN = N * N;
    const Q = zeros(NN);
    for (let q = 0; q < NN; q++) {
      Q[q] = Math.max(Qu[q] / qsum, 1e-100);
    }

    // コストと勾配の計算
    let cost = 0.0;
    const grad: number[][] = [];
    for (let i = 0; i < N; i++) {
      const gsum = new Array(dim).fill(0);
      for (let j = 0; j < N; j++) {
        cost += -P[i * N + j] * Math.log(Q[i * N + j]);
        const premult =
          4 * (pmul * P[i * N + j] - Q[i * N + j]) * Qu[i * N + j];
        for (let d = 0; d < dim; d++) {
          gsum[d] += premult * (Y[i][d] - Y[j][d]);
        }
      }
      grad.push(gsum);
    }

    return { cost, grad };
  }
}

interface PointProps {
  x: number;
  y: number;
  imageKey: string;
}

function Point({ x, y, imageKey }: PointProps) {
  const tooltipRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <div
        className="absolute w-10 h-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer hover:z-10 transition-transform hover:scale-110"
        style={{ left: x, top: y }}
        onMouseEnter={(e) => {
          if (tooltipRef.current) {
            tooltipRef.current.style.opacity = "0.9";
            tooltipRef.current.style.left = `${e.pageX + 10}px`;
            tooltipRef.current.style.top = `${e.pageY - 28}px`;
            tooltipRef.current.textContent = `Key: ${imageKey}`;
          }
        }}
        onMouseLeave={() => {
          if (tooltipRef.current) {
            tooltipRef.current.style.opacity = "0";
          }
        }}
      >
        <ImagePreview
          imageKey={imageKey}
          className="w-full h-full rounded-full"
        />
      </div>
      <div
        ref={tooltipRef}
        className="fixed bg-black text-white px-2 py-1 rounded text-sm pointer-events-none transition-opacity duration-200"
        style={{ opacity: 0 }}
      />
    </>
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

// 軸コンポーネント
interface AxisProps {
  type: "x" | "y";
  domain: [number, number];
  range: [number, number];
  ticks?: number;
}

function Axis({ type, domain, range, ticks = 5 }: AxisProps) {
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

export function TSNE({
  data,
}: {
  data: { key: string; embedding: number[] }[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const [tsne, setTsne] = useState<tSNE | null>(null);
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
      const tsneInstance = new tSNE({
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
      >
        <svg className="w-full h-full">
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
        </svg>
        <div className="absolute inset-0">
          {points.map((point, i) => (
            <Point key={i} x={point.x} y={point.y} imageKey={point.key} />
          ))}
        </div>
      </div>
    </div>
  );
}
