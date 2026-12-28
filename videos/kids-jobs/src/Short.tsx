import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, getInputProps } from "remotion";
import timing from "./timing.json";
import { Stage, SetApi } from "./engine";
import { SETS } from "./sets";

export const FPS = 30, FRAMES = Math.round(timing.dur * FPS), W = 1080, H = 1920;
const IRIS = 0.5; // s; opens in the pause between two lines
const S = timing.scenes, start = (i: number) => (i === 0 ? 0 : (S[i - 1].t1 + S[i].t0) / 2 - IRIS / 2 + 0.06);
let stage: Stage | null = null; const built = new Map<string, SetApi>();
const setOf = (i: number) => { const id = S[i].id; if (!built.has(id)) built.set(id, SETS[id]()); return built.get(id)!; };

export const Short = () => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null), k = (getInputProps() as { px?: number }).px ?? 1;
  useLayoutEffect(() => {
    stage ??= new Stage(ref.current!, W * k, H * k);
    const t = f / FPS; let i = 0; while (i + 1 < S.length && t >= start(i + 1)) i++;
    const u = i ? (t - start(i)) / IRIS : 1;
    if (u < 1) stage.frame(setOf(i - 1), t - S[i - 1].t0, setOf(i), t - S[i].t0, u); else stage.frame(setOf(i), t - S[i].t0);
  }, [f, k]);
  return <AbsoluteFill><canvas ref={ref} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
