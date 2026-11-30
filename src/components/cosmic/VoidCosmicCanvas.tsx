"use client";

import React, { useEffect, useRef } from "react";
import { cosmicFx, prefersReducedMotion, SUCK_MS, THROW_MS, type CosmicPhase } from "./cosmicFx";

/* ---------------------------------------------------------------------------
   The Grand Black Hole.

   Performance model (built for 120 FPS):
   - Static art (nebula, stars) is plain CSS and is painted once.
   - Heavy art (spiral arms, photon rings with glow) is pre-rendered ONCE into
     sprites. Per frame the canvas only clears, draws two sprites and ~140
     dots. No shadowBlur and no gradients are created inside the frame loop.
   - All motion is time based (delta-time), so it runs at the display refresh
     rate: 60, 90, 120 or 144 Hz look identical, only smoother.
   - Transition effects (pull, shockwave, flash) are Web Animations on
     transform / opacity, which run on the compositor thread.
   ------------------------------------------------------------------------- */

const TAU = Math.PI * 2;
const PARTICLE_COUNT = 140;
const COLORS = ["#ffffff", "#c084fc", "#38bdf8"] as const;
const ALPHAS = [0.9, 0.8, 0.8] as const;

interface Particle {
  a: number; // angle
  d: number; // distance from centre
  w: number; // angular speed (rad/s)
  v: number; // inward speed (px/s, at reference radius)
  s: number; // size
  c: number; // colour index
  age: number;
}

interface Bolt {
  pts: Array<[number, number]>;
  life: number;
  width: number;
  white: boolean;
}

// Deterministic star field so server and client markup match.
function buildStarField(): string {
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const layers: string[] = [];
  for (let i = 0; i < 70; i++) {
    const x = (rnd() * 100).toFixed(2);
    const y = (rnd() * 100).toFixed(2);
    const size = rnd() > 0.88 ? 2 : 1;
    const alpha = (0.25 + rnd() * 0.6).toFixed(2);
    layers.push(`radial-gradient(${size}px ${size}px at ${x}% ${y}%, rgba(255,255,255,${alpha}), transparent 100%)`);
  }
  return layers.join(",");
}
const STAR_FIELD = buildStarField();

function makeSprite(cssW: number, cssH: number, dpr: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = Math.ceil(cssW * dpr);
  c.height = Math.ceil(cssH * dpr);
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.scale(dpr, dpr);
    ctx.translate(cssW / 2, cssH / 2);
    draw(ctx);
  }
  return c;
}

export function VoidCosmicCanvas() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const holeRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ringInRef = useRef<HTMLDivElement | null>(null);
  const shockARef = useRef<HTMLDivElement | null>(null);
  const shockBRef = useRef<HTMLDivElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const hole = holeRef.current;
    const canvas = canvasRef.current;
    if (!stage || !hole || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduced = prefersReducedMotion();

    let dpr = 1;
    let R = 100; // hole radius in css px
    let S = 1000; // canvas side in css px
    let ringSize = 360;
    let spiralSprite: HTMLCanvasElement | null = null;
    let ringSprite: HTMLCanvasElement | null = null;
    let particles: Particle[] = [];
    const bolts: Bolt[] = [];

    /* ----------------------------- sizing ----------------------------- */
    const build = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextR = Math.round(Math.min(200, Math.max(75, Math.min(w, h) * 0.165)));
      if (nextR === R && nextDpr === dpr && spiralSprite) return;
      R = nextR;
      dpr = nextDpr;
      S = Math.round(R * 10);
      ringSize = Math.round(R * 3.8);

      stage.style.setProperty("--R", `${R}px`);
      hole.style.width = `${S}px`;
      hole.style.height = `${S}px`;
      hole.style.marginLeft = `${-S / 2}px`;
      hole.style.marginTop = `${-S / 2}px`;
      canvas.width = Math.ceil(S * dpr);
      canvas.height = Math.ceil(S * dpr);
      canvas.style.width = `${S}px`;
      canvas.style.height = `${S}px`;

      const k = R / 117; // scale for stroke widths

      // Spiral arms: drawn once, rotated every frame.
      spiralSprite = makeSprite(S, S, dpr, (g) => {
        const arms = 34;
        for (let i = 0; i < arms; i++) {
          const base = (i / arms) * TAU;
          g.beginPath();
          for (let step = 0; step < 26; step++) {
            const p = step / 26;
            const r = R * 0.95 + p * (R * 3.5);
            const a = base + Math.pow(p, 0.7) * 2.5;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (step === 0) g.moveTo(px, py);
            else g.lineTo(px, py);
          }
          g.strokeStyle =
            i % 3 === 0
              ? "rgba(255,255,255,0.34)"
              : i % 2 === 0
              ? "rgba(216,180,254,0.28)"
              : "rgba(56,189,248,0.22)";
          g.lineWidth = (i % 4 === 0 ? 3.2 : 1.4) * Math.max(0.7, k);
          g.stroke();
        }
      });

      // Event horizon + photon rings: drawn once with glow.
      ringSprite = makeSprite(ringSize, ringSize, dpr, (g) => {
        g.beginPath();
        g.arc(0, 0, R * 0.94, 0, TAU);
        g.fillStyle = "#010003";
        g.fill();

        const ring = (radius: number, color: string, glow: string, blur: number, width: number) => {
          g.save();
          g.shadowColor = glow;
          g.shadowBlur = blur * dpr;
          g.beginPath();
          g.arc(0, 0, radius, 0, TAU);
          g.strokeStyle = color;
          g.lineWidth = width;
          g.stroke();
          g.restore();
        };
        ring(R * 1.08, "rgba(244,63,94,0.5)", "#f43f5e", 40, 2.5 * Math.max(0.8, k));
        ring(R * 1.02, "rgba(216,180,254,0.95)", "#c084fc", 70, 5 * Math.max(0.8, k));
        ring(R * 0.97, "#ffffff", "#ffffff", 40, 3.6 * Math.max(0.8, k));
      });

      // Particles keep their relative positions across rebuilds.
      if (particles.length === 0) {
        particles = Array.from({ length: PARTICLE_COUNT }, () => spawn(true));
      }
    };

    const spawn = (initial: boolean): Particle => ({
      a: Math.random() * TAU,
      d: R * (initial ? 1 + Math.random() * 3.6 : 2.4 + Math.random() * 2.2),
      w: 0.5 + Math.random() * 0.9,
      v: 28 + Math.random() * 46,
      s: 1 + Math.random() * 2.2,
      c: Math.random() > 0.4 ? 0 : Math.random() > 0.5 ? 1 : 2,
      age: initial ? 1 : 0,
    });

    const spawnBolt = () => {
      const a = Math.random() * TAU;
      const startD = R * (2.2 + Math.random() * 2.2);
      let x = Math.cos(a) * startD;
      let y = Math.sin(a) * startD;
      const endA = a + (Math.random() - 0.5) * 0.8;
      const tx = Math.cos(endA) * R * 0.98;
      const ty = Math.sin(endA) * R * 0.98;
      const steps = 14;
      const dx = (tx - x) / steps;
      const dy = (ty - y) / steps;
      const pts: Array<[number, number]> = [[x, y]];
      for (let i = 1; i <= steps; i++) {
        const jitter = (1 - i / steps) * 45 * (R / 117);
        x += dx + (Math.random() - 0.5) * jitter;
        y += dy + (Math.random() - 0.5) * jitter;
        pts.push([x, y]);
      }
      bolts.push({ pts, life: 1, width: (1.6 + Math.random() * 1.6) * Math.max(0.8, R / 117), white: Math.random() > 0.35 });
    };

    /* ------------------------ transition effects ------------------------ */
    let holeAnim: Animation | null = null;
    const ease = {
      suck: "cubic-bezier(0.6, 0, 0.9, 0.4)",
      throw: "cubic-bezier(0.16, 1, 0.3, 1)",
    };

    const swapHoleAnim = (next: Animation) => {
      const prev = holeAnim;
      holeAnim = next;
      prev?.cancel();
    };

    const onPhase = (phase: CosmicPhase) => {
      stage.dataset.fx = phase === "idle" ? "" : "on";
      if (reduced) return;
      const ringIn = ringInRef.current;
      const shockA = shockARef.current;
      const shockB = shockBRef.current;
      const flash = flashRef.current;

      if (phase === "suck") {
        swapHoleAnim(
          hole.animate([{ transform: "scale(1)" }, { transform: "scale(1.45)" }], {
            duration: SUCK_MS,
            easing: ease.suck,
            fill: "forwards",
          })
        );
        ringIn?.animate(
          [
            { transform: "scale(1)", opacity: 0, offset: 0 },
            { opacity: 0.95, offset: 0.4 },
            { transform: "scale(0.04)", opacity: 0, offset: 1 },
          ],
          { duration: SUCK_MS, easing: "cubic-bezier(0.5, 0, 0.9, 0.4)" }
        );
      } else if (phase === "throw") {
        swapHoleAnim(
          hole.animate([{ transform: "scale(1.45)" }, { transform: "scale(1)" }], {
            duration: THROW_MS,
            easing: ease.throw,
          })
        );
        const shock: Keyframe[] = [
          { transform: "scale(0.03)", opacity: 1, offset: 0 },
          { opacity: 0.85, offset: 0.45 },
          { transform: "scale(1)", opacity: 0, offset: 1 },
        ];
        shockA?.animate(shock, { duration: THROW_MS + 100, easing: "cubic-bezier(0.12, 0.8, 0.2, 1)" });
        shockB?.animate(shock, { duration: THROW_MS + 100, delay: 35, easing: "cubic-bezier(0.12, 0.8, 0.2, 1)", fill: "backwards" });
        flash?.animate(
          [{ opacity: 0 }, { opacity: 0.55, offset: 0.1 }, { opacity: 0 }],
          { duration: THROW_MS, easing: "ease-out" }
        );
      } else if (phase === "idle") {
        swapHoleAnim(hole.animate([{ transform: "scale(1)" }, { transform: "scale(1)" }], { duration: 1 }));
      }
    };
    const unsubscribe = cosmicFx.subscribe(onPhase);

    /* ----------------------- dim while scrolled away ----------------------- */
    let scrollQueued = false;
    const onScroll = () => {
      if (scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(() => {
        scrollQueued = false;
        const k = Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.9));
        stage.style.setProperty("--dim", (0.3 + 0.7 * k).toFixed(3));
      });
    };

    /* ------------------------------ loop ------------------------------ */
    let raf = 0;
    let last = 0;
    let rotation = 0;
    let time = 0;
    let nextBolt = performance.now() + 900;
    const motion = reduced ? 0.15 : 1;

    const frame = (ts: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, last ? (ts - last) / 1000 : 1 / 60);
      last = ts;
      time += dt;

      // Speed boost while the hole is swallowing / spitting out a page.
      let boost = 1;
      const elapsed = Math.max(0, ts - cosmicFx.since);
      switch (cosmicFx.phase) {
        case "suck": {
          const p = Math.min(1, elapsed / SUCK_MS);
          boost = 1 + 5 * p * p;
          break;
        }
        case "hold":
          boost = 6;
          break;
        case "throw": {
          const p = Math.min(1, elapsed / THROW_MS);
          boost = 6 - 5 * (1 - Math.pow(1 - p, 3));
          break;
        }
      }

      rotation += dt * 0.55 * boost * motion;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, S, S);
      const c = S / 2;

      // 1. spiral arms
      if (spiralSprite) {
        ctx.save();
        ctx.translate(c, c);
        ctx.rotate(rotation);
        ctx.drawImage(spiralSprite, -S / 2, -S / 2, S, S);
        ctx.restore();
      }

      // 2. infalling particles, batched by colour
      const rs = R / 117;
      for (let ci = 0; ci < COLORS.length; ci++) {
        ctx.fillStyle = COLORS[ci];
        ctx.globalAlpha = ALPHAS[ci];
        ctx.beginPath();
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (p.c !== ci) continue;
          const x = c + Math.cos(p.a) * p.d;
          const y = c + Math.sin(p.a) * p.d;
          const fade = Math.min(1, p.age / 0.5) * Math.min(1, (p.d - R * 0.95) / (R * 0.7));
          const size = p.s * Math.max(0.05, fade);
          ctx.moveTo(x + size, y);
          ctx.arc(x, y, size, 0, TAU);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const orbit = Math.min(2.4, Math.max(0.5, Math.pow((R * 3) / p.d, 1.1)));
        p.a += p.w * orbit * dt * boost * motion;
        p.d -= p.v * rs * dt * boost * motion;
        p.age += dt;
        if (p.d <= R * 0.92) particles[i] = spawn(false);
      }

      // 3. event horizon + photon rings
      if (ringSprite) {
        ctx.globalAlpha = 0.93 + 0.07 * Math.sin(time * 2.1);
        ctx.drawImage(ringSprite, c - ringSize / 2, c - ringSize / 2, ringSize, ringSize);
        ctx.globalAlpha = 1;
      }

      // 4. lightning (no blur: a wide faint stroke + a thin bright one)
      if (!reduced && ts > nextBolt) {
        spawnBolt();
        if (Math.random() > 0.3) spawnBolt();
        const f = flashRef.current;
        if (f && cosmicFx.phase === "idle") {
          f.animate([{ opacity: 0 }, { opacity: 0.1, offset: 0.15 }, { opacity: 0 }], { duration: 320 });
        }
        nextBolt = ts + 1300 + Math.random() * 2000;
      }
      if (bolts.length) {
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        for (let i = bolts.length - 1; i >= 0; i--) {
          const b = bolts[i];
          b.life -= dt * 3;
          if (b.life <= 0) {
            bolts.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.moveTo(c + b.pts[0][0], c + b.pts[0][1]);
          for (let j = 1; j < b.pts.length; j++) ctx.lineTo(c + b.pts[j][0], c + b.pts[j][1]);
          ctx.globalAlpha = b.life * 0.3;
          ctx.strokeStyle = "#c084fc";
          ctx.lineWidth = b.width * 4;
          ctx.stroke();
          ctx.globalAlpha = b.life;
          ctx.strokeStyle = b.white ? "#ffffff" : "#e9d5ff";
          ctx.lineWidth = b.width;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    };

    build();
    onScroll();
    raf = requestAnimationFrame(frame);

    let resizeQueued = false;
    const onResize = () => {
      if (resizeQueued) return;
      resizeQueued = true;
      requestAnimationFrame(() => {
        resizeQueued = false;
        build();
        onScroll();
      });
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      unsubscribe();
      holeAnim?.cancel();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={stageRef} className="void-bg" aria-hidden="true">
      <div className="void-bg-stars" style={{ backgroundImage: STAR_FIELD }} />
      <div className="void-bg-nebula" />
      <div ref={holeRef} className="void-bg-hole">
        <canvas ref={canvasRef} />
      </div>
      <div ref={ringInRef} className="void-bg-ring void-bg-ring-in" />
      <div ref={shockARef} className="void-bg-ring void-bg-shock-a" />
      <div ref={shockBRef} className="void-bg-ring void-bg-shock-b" />
      <div ref={flashRef} className="void-bg-flash" />
    </div>
  );
}

export default VoidCosmicCanvas;
