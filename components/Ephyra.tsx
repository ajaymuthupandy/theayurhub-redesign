"use client";
import { useEffect, useRef } from "react";

/** Ephyra: 8-lobed translucent jellyfish larvae that pulse, drift and part around the pointer.
 *  Performance: 1x canvas, pre-rendered glow sprite, gradients cached per larva (drawn at origin and translated),
 *  and the loop fully stops while the section is off-screen or the tab is hidden. */
type E = { x: number; y: number; r: number; ph: number; sp: number; vx: number; vy: number; rot: number; body: CanvasGradient; path: Path2D };

export default function Ephyra({ count = 9, tone = "olive", light = false }: { count?: number; tone?: "olive" | "root"; light?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d", { alpha: true })!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const col = light ? [124, 132, 69] : tone === "olive" ? [171, 178, 107] : [196, 160, 98];
    const rgb = `${col[0]},${col[1]},${col[2]}`;
    const core = light ? "255,255,250" : "240,236,214";
    const edge = light ? `rgba(110,118,60,0.5)` : `rgba(220,226,170,0.55)`;
    const fil = `rgba(${rgb},${light ? 0.2 : 0.24})`;
    let w = 0, h = 0, raf = 0, running = false, inView = false;
    const mouse = { x: -9999, y: -9999 };
    let list: E[] = [];

    // glow sprite rendered once
    const glow = document.createElement("canvas");
    glow.width = glow.height = 128;
    const g = glow.getContext("2d")!;
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, `rgba(${rgb},${light ? 0.16 : 0.26})`);
    gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);

    const shape = (r: number) => {
      const p = new Path2D(), arms = 8, steps = arms * 6;
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * Math.PI * 2, k = (i % 6) / 6;
        const arm = Math.pow(Math.sin(k * Math.PI), 0.8);
        const fork = k > 0.4 && k < 0.6 ? -0.12 : 0;
        const rr = r * (0.42 + (0.58 + fork) * arm);
        const x = Math.cos(t) * rr, y = Math.sin(t) * rr * 0.92;
        if (i) p.lineTo(x, y); else p.moveTo(x, y);
      }
      p.closePath();
      p.moveTo(r * 0.22, 0); p.arc(0, 0, r * 0.22, 0, Math.PI * 2);
      return p;
    };

    const build = () => {
      w = c.clientWidth; h = c.clientHeight;
      c.width = w; c.height = h; // 1x: soft translucent shapes don't need retina
      list = Array.from({ length: count }, (_, i) => {
        const r = 18 + Math.random() * (i % 3 === 0 ? 40 : 24);
        const body = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
        body.addColorStop(0, `rgba(${core},${light ? 0.32 : 0.42})`);
        body.addColorStop(0.5, `rgba(${rgb},${light ? 0.18 : 0.26})`);
        body.addColorStop(1, `rgba(${rgb},0.05)`);
        return {
          x: Math.random() * w, y: Math.random() * h, r, ph: Math.random() * 6.28, sp: 0.9 + Math.random() * 0.8,
          vx: (Math.random() - 0.5) * 0.15, vy: -0.12 - Math.random() * 0.22, rot: Math.random() * Math.PI, body, path: shape(r),
        };
      });
    };

    const frame = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      const t = time * 0.001;
      ctx.lineWidth = 0.8;
      for (const e of list) {
        const p = (Math.sin(t * e.sp * 2 + e.ph) + 1) / 2;
        e.y += e.vy * (0.6 + p * 1.6);
        e.x += e.vx + Math.sin(t * 0.4 + e.ph) * 0.12;
        e.rot += 0.0016 * e.sp;
        const dx = e.x - mouse.x, dy = e.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 32400 && d2 > 0.01) { const d = Math.sqrt(d2), f = (180 - d) / 180; e.x += (dx / d) * f * 2.2; e.y += (dy / d) * f * 2.2; }
        if (e.y < -e.r * 3) { e.y = h + e.r * 2; e.x = Math.random() * w; }
        if (e.x < -e.r * 2) e.x = w + e.r; else if (e.x > w + e.r * 2) e.x = -e.r;

        const s = e.r * 2.4;
        ctx.globalAlpha = 0.75 + p * 0.25;
        ctx.drawImage(glow, e.x - s, e.y - s, s * 2, s * 2);

        // filaments
        ctx.strokeStyle = fil;
        ctx.beginPath();
        for (let k = 0; k < 4; k++) {
          const a = e.rot + k * 1.5708;
          const sx = e.x + Math.cos(a) * e.r * 0.3, sy = e.y + Math.sin(a) * e.r * 0.3, len = e.r * (2.2 + p);
          ctx.moveTo(sx, sy);
          ctx.bezierCurveTo(sx + Math.sin(t * 1.3 + k) * 10, sy + len * 0.35, sx - Math.sin(t * 1.1 + k) * 14, sy + len * 0.7, sx + Math.sin(t + k * 2) * 8, sy + len);
        }
        ctx.stroke();

        // body (cached path + gradient, pulsed by scale)
        const sc = 1 - 0.16 * p;
        ctx.setTransform(sc * Math.cos(e.rot), sc * Math.sin(e.rot), -sc * Math.sin(e.rot), sc * Math.cos(e.rot), e.x, e.y);
        ctx.fillStyle = e.body; ctx.fill(e.path);
        ctx.strokeStyle = edge; ctx.stroke(e.path);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
      ctx.globalAlpha = 1;
    };

    const loop = (time: number) => { frame(time); raf = requestAnimationFrame(loop); };
    const start = () => { if (!running && inView && !document.hidden && !reduce) { running = true; raf = requestAnimationFrame(loop); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    build();
    if (reduce) frame(0);
    const host = c.parentElement!;
    const onMove = (ev: PointerEvent) => { const r = c.getBoundingClientRect(); mouse.x = ev.clientX - r.left; mouse.y = ev.clientY - r.top; };
    const onLeave = () => { mouse.x = mouse.y = -9999; };
    const onVis = () => (document.hidden ? stop() : start());
    let rt = 0;
    const onResize = () => { clearTimeout(rt); rt = window.setTimeout(build, 150); };
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVis);
    const io = new IntersectionObserver(([en]) => { inView = en.isIntersecting; if (inView) start(); else stop(); });
    io.observe(c);
    return () => {
      stop(); io.disconnect(); clearTimeout(rt);
      host.removeEventListener("pointermove", onMove); host.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize); document.removeEventListener("visibilitychange", onVis);
    };
  }, [count, tone, light]);

  return <canvas ref={ref} className="ephyra" aria-hidden="true" />;
}
