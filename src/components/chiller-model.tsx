"use client";

import { useEffect, useRef } from "react";
import { buildChiller, type ChillerPart, type Vec } from "@/lib/chiller-geometry";

const TILT = 0.34;
const YAW = -0.62;
const DISTANCE = 11;
const LEVELS = 6; // brightness steps, so each frame needs only a few strokes

/**
 * Wireframe of a water-cooled chiller with refrigerant moving round it. Decorative: the links around it carry the meaning.
 * Elements marked data-part inside the same [data-chiller] box get a leader line, and highlight their part on hover or focus.
 */
export function ChillerModel({ focus, className = "" }: { focus?: ChillerPart; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    const box = canvas.closest<HTMLElement>("[data-chiller]") ?? canvas.parentElement!;
    if (!ctx) return;

    const css = getComputedStyle(document.documentElement);
    const color = (name: string) => css.getPropertyValue(`--color-${name}`).trim();
    const tint = { mint: color("mint"), sky: color("sky"), pale: color("pale"), white: color("white") };
    const partTint: Record<ChillerPart, string> = { compressor: tint.white, condenser: tint.mint, evaporator: tint.sky, controls: tint.pale };
    const model = buildChiller();
    const labels = [...box.querySelectorAll<HTMLElement>("[data-part]")];
    const still = matchMedia("(prefers-reduced-motion: reduce)");

    let width = 0, height = 0, scale = 1, cx = 0, cy = 0;
    let leaders: { part: ChillerPart; x: number; y: number }[] = [];
    let active = focus;
    let pointer = 0, turn = 0, frame = 0, visible = false;

    const measure = () => {
      const area = canvas.getBoundingClientRect();
      const ratio = Math.min(devicePixelRatio || 1, 2);
      width = area.width;
      height = area.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      leaders = labels.map((el) => {
        const r = el.getBoundingClientRect();
        const above = r.top + r.height / 2 < area.top + height / 2;
        return { part: el.dataset.part as ChillerPart, x: r.left - area.left + r.width / 2, y: (above ? r.bottom : r.top) - area.top };
      });
      // Keep the model between the upper and lower labels.
      const top = Math.max(0, ...leaders.filter((l) => l.y < height / 2).map((l) => l.y));
      const bottom = Math.min(height, ...leaders.filter((l) => l.y > height / 2).map((l) => l.y));
      cx = width / 2;
      scale = Math.min(width / 5.3, (bottom - top) / (leaders.length ? 4.7 : 4.1));
      cy = (top + bottom) / 2 - scale * 0.25; // the machine sits below its origin
    };

    const draw = (time: number) => {
      const yaw = YAW + (still.matches ? 0 : Math.sin(time / 5200) * 0.2) + turn;
      const [cosY, sinY, cosT, sinT] = [Math.cos(yaw), Math.sin(yaw), Math.cos(TILT), Math.sin(TILT)];
      const rotate = ([x, y, z]: Vec): Vec => {
        const depth = z * cosY - x * sinY;
        return [x * cosY + z * sinY, y * cosT - depth * sinT, y * sinT + depth * cosT];
      };
      const project = (p: Vec): [number, number] => {
        const [x, y, z] = rotate(p);
        const k = (DISTANCE / (DISTANCE - z)) * scale;
        return [cx + x * k, cy - y * k];
      };
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";

      const buckets = new Map<string, Path2D>();
      for (const line of model.lines) {
        const facing = line.normal ? rotate(line.normal)[2] : 0.5;
        let light = facing > 0 ? 0.3 + facing * 0.6 : 0.09;
        light *= line.weight;
        if (active) light *= line.part === active ? 1.5 : 0.4;
        const level = Math.max(1, Math.min(LEVELS, Math.round(light * LEVELS)));
        const key = `${line.part}|${level}`;
        let path = buckets.get(key);
        if (!path) buckets.set(key, (path = new Path2D()));
        const [ax, ay] = project(line.a);
        const [bx, by] = project(line.b);
        path.moveTo(ax, ay);
        path.lineTo(bx, by);
      }
      for (const [key, path] of buckets) {
        const [part, level] = key.split("|");
        ctx.strokeStyle = partTint[part as ChillerPart];
        ctx.globalAlpha = Number(level) / LEVELS;
        ctx.lineWidth = part === active ? 1.5 : 1;
        ctx.stroke(path);
      }

      // Pipework: two edges either side of the centre line.
      for (const pipe of model.pipes) {
        const points = pipe.points.map(project);
        ctx.strokeStyle = tint[pipe.tint];
        ctx.globalAlpha = active ? 0.4 : 0.75;
        ctx.lineWidth = 1;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          points.forEach(([x, y], i) => {
            const [px, py] = points[Math.max(0, i - 1)];
            const [nx, ny] = points[Math.min(points.length - 1, i + 1)];
            const length = Math.hypot(nx - px, ny - py) || 1;
            const offset = (side * pipe.radius * scale) / length;
            ctx.lineTo(x - (ny - py) * offset, y + (nx - px) * offset);
          });
          ctx.stroke();
        }
      }

      // Refrigerant: hot side mint, cold side sky.
      const shift = still.matches ? 0 : time / 26000;
      ctx.globalAlpha = 1;
      const count = 72;
      for (const name of ["mint", "sky"] as const) {
        ctx.fillStyle = tint[name];
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const at = model.flowAt((i / count + shift) % 1);
          if (at.tint !== name) continue;
          const [x, y] = project(at.point);
          const r = Math.max(1.3, scale * 0.022);
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      for (const l of leaders) {
        const [x, y] = project(model.anchors[l.part]);
        const elbow = l.y + (y - l.y) * 0.35;
        ctx.strokeStyle = ctx.fillStyle = partTint[l.part];
        ctx.globalAlpha = !active || active === l.part ? 0.9 : 0.3;
        ctx.lineWidth = active === l.part ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(l.x, l.y);
        ctx.lineTo(l.x, elbow);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (time: number) => {
      turn += (pointer - turn) * 0.05;
      draw(time);
      frame = visible && !still.matches ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => {
      if (!frame && visible) frame = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") pointer = (e.clientX / innerWidth - 0.5) * 0.35;
    };
    const onPick = (e: Event) => {
      active = ((e.target as HTMLElement).closest<HTMLElement>("[data-part]")?.dataset.part as ChillerPart) ?? focus;
      wake();
    };
    const onLeave = () => {
      active = focus;
      wake();
    };

    const sizes = new ResizeObserver(() => {
      measure();
      draw(performance.now());
    });
    sizes.observe(box);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    seen.observe(canvas);
    addEventListener("pointermove", onMove, { passive: true });
    box.addEventListener("pointerover", onPick);
    box.addEventListener("focusin", onPick);
    box.addEventListener("pointerleave", onLeave);
    box.addEventListener("focusout", onLeave);
    still.addEventListener("change", wake);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      seen.disconnect();
      removeEventListener("pointermove", onMove);
      box.removeEventListener("pointerover", onPick);
      box.removeEventListener("focusin", onPick);
      box.removeEventListener("pointerleave", onLeave);
      box.removeEventListener("focusout", onLeave);
      still.removeEventListener("change", wake);
    };
  }, [focus]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
