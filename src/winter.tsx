import { memo, useEffect, useRef } from "react";

export const Snowfall = memo(function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let last = performance.now();
    let timer: number | undefined;
    let flakes: { x: number; y: number; size: number; speed: number; phase: number }[] = [];

    function draw() {
      if (!context) return;
      const now = performance.now();
      const elapsed = Math.min((now - last) / 1000, 0.12);
      last = now;
      context.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        flake.y += elapsed * flake.speed;
        if (flake.y > height + 4) flake.y = -4;
        const x = flake.x + Math.sin(now / 1700 + flake.phase) * 16;
        context.fillStyle = flake.size > 2 ? "#eff8ffd4" : "#eff8ff85";
        context.beginPath();
        context.arc(x, flake.y, flake.size, 0, Math.PI * 2);
        context.fill();
      }
    }

    function resize() {
      if (!canvas || !context) return;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      context.setTransform(scale, 0, 0, scale, 0, 0);
      const desktop = width >= 691;
      flakes = Array.from({ length: desktop ? 72 : 34 }, () => ({
        x: Math.random() * width, y: Math.random() * height,
        size: (desktop ? 1.5 : 0.9) + Math.random() * (desktop ? 1.9 : 1.5),
        speed: 27 + Math.random() * 57, phase: Math.random() * Math.PI * 2,
      }));
      draw();
    }

    function syncVisibility() {
      window.clearInterval(timer);
      if (document.visibilityState !== "hidden") {
        last = performance.now();
        draw();
        timer = window.setInterval(draw, 1000 / 40);
      }
    }

    resize();
    syncVisibility();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  return <canvas className="winter-snow" ref={canvasRef} aria-hidden="true" />;
});
