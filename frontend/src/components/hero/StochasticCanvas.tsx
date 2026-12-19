import { useEffect, useRef, useState } from "react";

interface StochasticCanvasProps {
  theme: "dark" | "light"
}

export function StochasticCanvas({ theme }: StochasticCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ targetX: number; currentX: number; spread: number }>({
    targetX: 0.62,
    currentX: 0.62,
    spread: 0.095,
  });
  const [telemetry, setTelemetry] = useState({ mu: "0.62", sigma: "0.10" });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let animationFrameId = 0;
    let tick = 0;

    const particles = Array.from({ length: 34 }, (_, idx) => ({
      u: (idx + 0.5) / 34,
      phase: idx * 1.37,
      speed: 0.003 + (idx % 5) * 0.0008,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const drawFrame = () => {
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      ctx.clearRect(0, 0, width, height);

      const pointer = pointerRef.current;
      pointer.currentX += (pointer.targetX - pointer.currentX) * 0.06;

      const isDark = theme === "dark";
      const ridgeCount = 7;
      const baseBottom = height * 0.86;
      const amplitude = height * 0.34;

      for (let r = 0; r < ridgeCount; r += 1) {
        const depth = r / (ridgeCount - 1);
        const baselineY = baseBottom - depth * (height * 0.42);
        const mu1 = 0.32 + Math.sin(tick * 0.7 + r * 0.55) * 0.06;
        const sigma1 = 0.11 + depth * 0.035;
        const mu2 = pointer.currentX + (depth - 0.5) * 0.08;
        const sigma2 = pointer.spread + Math.cos(tick * 0.5 + r) * 0.012;

        ctx.beginPath();
        const steps = 110;
        for (let i = 0; i <= steps; i += 1) {
          const u = i / steps;
          const x = u * width;
          const g1 = Math.exp(-0.5 * Math.pow((u - mu1) / sigma1, 2));
          const g2 = Math.exp(-0.5 * Math.pow((u - mu2) / sigma2, 2));
          const harmonic = Math.sin(u * 14 + tick * 1.1 + r) * 0.035;
          const density = (0.52 * g1 + 0.68 * g2 + harmonic) * (1 - depth * 0.28);
          const y = baselineY - Math.max(0, density) * amplitude;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        if (r === ridgeCount - 1) {
          ctx.strokeStyle = isDark ? "rgba(245, 158, 11, 0.78)" : "rgba(217, 119, 6, 0.72)";
          ctx.lineWidth = 2;
        } else if (r === ridgeCount - 3) {
          ctx.strokeStyle = isDark ? "rgba(56, 189, 248, 0.55)" : "rgba(2, 132, 199, 0.48)";
          ctx.lineWidth = 1.5;
        } else {
          const alpha = isDark ? 0.12 + (1 - depth) * 0.16 : 0.1 + (1 - depth) * 0.15;
          ctx.strokeStyle = isDark ? `rgba(243, 241, 234, ${alpha})` : `rgba(18, 21, 28, ${alpha})`;
          ctx.lineWidth = 1.1;
        }
        ctx.stroke();
      }

      for (const p of particles) {
        const waveY =
          baseBottom -
          0.18 * height -
          Math.exp(-0.5 * Math.pow((p.u - pointer.currentX) / (pointer.spread * 1.3), 2)) * amplitude * 0.55 +
          Math.sin(tick * 1.4 + p.phase) * 14;
        ctx.beginPath();
        ctx.arc(p.u * width, waveY, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? "rgba(245, 158, 11, 0.55)" : "rgba(217, 119, 6, 0.5)";
        ctx.fill();
        if (!prefersReducedMotion) {
          p.u = (p.u + p.speed * 0.22) % 1;
        }
      }

      if (!prefersReducedMotion) {
        tick += 0.014;
        animationFrameId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
    };
  }, [theme]);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const normX = Math.min(0.88, Math.max(0.14, (event.clientX - rect.left) / rect.width));
    const normY = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    const spread = 0.065 + normY * 0.075;
    pointerRef.current.targetX = normX;
    pointerRef.current.spread = spread;
    setTelemetry({ mu: normX.toFixed(2), sigma: spread.toFixed(2) });
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      className="relative h-72 sm:h-80 lg:h-[360px] w-full rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 overflow-hidden backdrop-blur-xs"
    >
      <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between pointer-events-none">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-1 font-mono-tabular text-[11px] text-[var(--text-secondary)]">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          Kernel Density Field · Move cursor to shift mode
        </span>
        <span className="hidden sm:inline-block rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-2.5 py-1 font-mono-tabular text-[11px] text-[var(--text-muted)]">
          μ₂={telemetry.mu} · σ₂={telemetry.sigma}
        </span>
      </div>
      <canvas ref={canvasRef} className="h-full w-full block" />
      <div className="absolute bottom-3 left-4 right-4 flex justify-between font-mono-tabular text-[10px] text-[var(--text-muted)] pointer-events-none">
        <span>x = 0.00</span>
        <span>f(x | μ, σ²) = Σ wₖ φ((x - μₖ)/σₖ)</span>
        <span>x = 1.00</span>
      </div>
    </div>
  );
}
