"use client";

import { useEffect, useRef } from "react";

type Burst = { x: number; y: number; id: number } | null;
type Particle = { x: number; y: number; vx: number; vy: number; gravity: number; size: number; spin: number; rotation: number; age: number; life: number; color: string; shape: number; trail: boolean };
const colors = ["#E3DAB6", "#F6F2E4", "#BFB17E", "#4561AE", "#A3B2DC", "#FFFFFF"];

export function LaunchParticles({ burst }: { burst: Burst }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const latestBurst = useRef<Burst>(null);
  useEffect(() => { latestBurst.current = burst; }, [burst]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return;

    let frame = 0;
    let lastFrame = 0;
    let width = 0;
    let height = 0;
    let handledBurst = 0;
    const started = performance.now();
    const particles: Particle[] = [];
    const fireworks = [800, 1600, 2450, 3350, 4400];
    const fired = new Set<number>();
    const random = (min: number, max: number) => min + Math.random() * (max - min);
    const resize = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const addConfetti = (x: number, y: number, count: number, speed = 1) => {
      for (let i = 0; i < count; i += 1) {
        const angle = random(-Math.PI, 0);
        const velocity = random(2, 7) * speed;
        particles.push({ x, y, vx: Math.cos(angle) * velocity + random(-1, 1), vy: Math.sin(angle) * velocity, gravity: random(0.03, 0.1), size: random(3, 8), spin: random(-0.09, 0.09), rotation: random(0, Math.PI), age: 0, life: random(100, 205), color: colors[Math.floor(Math.random() * colors.length)], shape: Math.floor(Math.random() * 3), trail: Math.random() > 0.48 });
      }
    };
    const addFirework = (x: number, y: number) => {
      const count = width < 600 ? 22 : 34;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + random(-0.08, 0.08);
        const velocity = random(1.4, 4.2);
        particles.push({ x, y, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity, gravity: 0.025, size: random(1.5, 3), spin: 0, rotation: 0, age: 0, life: random(45, 95), color: Math.random() > 0.4 ? "#F6F2E4" : "#BFB17E", shape: 3, trail: true });
      }
    };
    const draw = (time: number) => {
      frame = 0;
      if (document.hidden) return;
      if (time - lastFrame < 15) { frame = requestAnimationFrame(draw); return; }
      lastFrame = time;
      const elapsed = time - started;
      context.clearRect(0, 0, width, height);

      if (elapsed < 1100 && Math.floor(elapsed / 48) !== Math.floor((elapsed - 16) / 48)) {
        const scale = width < 600 ? 0.4 : 1;
        const count = Math.max(5, Math.round(13 * scale));
        addConfetti(width * 0.018, height * 0.96, count, 1.15);
        addConfetti(width * 0.982, height * 0.96, count, 1.15);
      }
      fireworks.forEach((at, index) => {
        if (elapsed >= at && !fired.has(index)) {
          fired.add(index);
          const x = width * (0.15 + index * 0.175);
          addFirework(x, height * random(0.16, 0.36));
        }
      });
      const extra = latestBurst.current;
      if (extra && extra.id !== handledBurst) {
        handledBurst = extra.id;
        addConfetti(extra.x * width, extra.y * height, width < 600 ? 20 : 50, 0.95);
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.age += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.995;
        p.rotation += p.spin;
        context.globalAlpha = Math.max(0, 1 - p.age / p.life);
        if (p.trail) {
          context.strokeStyle = p.color;
          context.lineWidth = p.shape === 3 ? 1.3 : 0.65;
          context.beginPath();
          context.moveTo(p.x, p.y);
          context.lineTo(p.x - p.vx * 2.4, p.y - p.vy * 2.4);
          context.stroke();
        }
        context.save();
        context.translate(p.x, p.y);
        context.rotate(p.rotation);
        context.fillStyle = p.color;
        if (p.shape === 3) {
          context.beginPath();
          context.arc(0, 0, p.size, 0, Math.PI * 2);
          context.fill();
        } else if (p.shape === 1) {
          context.beginPath();
          for (let side = 0; side < 6; side += 1) {
            const angle = (Math.PI / 3) * side;
            const px = Math.cos(angle) * p.size;
            const py = Math.sin(angle) * p.size;
            if (side === 0) context.moveTo(px, py); else context.lineTo(px, py);
          }
          context.closePath();
          context.fill();
        } else if (p.shape === 2) {
          context.beginPath();
          context.ellipse(0, 0, p.size * 0.45, p.size, 0, 0, Math.PI * 2);
          context.fill();
        } else context.fillRect(-p.size / 2, -p.size, p.size, p.size * 2);
        context.restore();
        if (p.age > p.life || p.y > height + 40) particles.splice(i, 1);
      }
      context.globalAlpha = 1;
      if (elapsed < 5500 || particles.length) frame = requestAnimationFrame(draw);
    };
    const visibility = () => {
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
      else if (!frame) frame = requestAnimationFrame(draw);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", visibility);
      particles.length = 0;
    };
  }, []);

  return <canvas className="launch-particles" ref={canvasRef} aria-hidden="true" />;
}
