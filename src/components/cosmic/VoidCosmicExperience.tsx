"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";

interface LightningBolt {
  points: Array<{ x: number; y: number }>;
  alpha: number;
  maxAlpha: number;
  width: number;
  color: string;
}

interface Particle {
  angle: number;
  distance: number;
  speed: number;
  radialSpeed: number;
  size: number;
  alpha: number;
  color: string;
}

export function CosmicExperience() {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Transition States: 'idle' | 'sucking' | 'emerging'
  const [transitionState, setTransitionState] = useState<"idle" | "sucking" | "emerging">("idle");
  const previousPathRef = useRef(pathname);

  // Check route context
  const isStudio = pathname.includes("/studio");
  const isToolsList = pathname.endsWith("/tools") || pathname.endsWith("/tools/");
  const isTool = pathname.includes("/tools/") && !isToolsList;

  // Handle Black Hole navigation sucker
  useEffect(() => {
    const handleNavigationIntercept = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const anchor = target.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("http")) return;
      // Downloads / blob: / data: links must never be hijacked into a router navigation
      // (that sent the whole tab to blob:https://... and broke saving the file).
      if (anchor.hasAttribute("download") || /^(blob:|data:|javascript:|tel:)/i.test(href)) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (href === pathname) return;

      // Only trigger cosmic black hole suck when navigating into or out of tools/studio
      const isNavigatingToTool = href.includes("/tools/") && href.split("/tools/")[1]?.length > 0;
      const isNavigatingStudio = href.includes("/studio");

      if (isNavigatingToTool || isNavigatingStudio || isTool) {
        e.preventDefault();
        e.stopPropagation();

        setTransitionState("sucking");

        // Wait for blackhole suction vortex to consume the screen
        setTimeout(() => {
          router.push(href);
        }, 550);
      }
    };

    document.addEventListener("click", handleNavigationIntercept, true);
    return () => document.removeEventListener("click", handleNavigationIntercept, true);
  }, [pathname, router, isTool]);

  // When pathname changes, trigger emerging transition from the singularity
  useEffect(() => {
    if (previousPathRef.current !== pathname) {
      previousPathRef.current = pathname;
      setTransitionState("emerging");
      const timer = setTimeout(() => {
        setTransitionState("idle");
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  // Dynamic 60 FPS Canvas Simulation matching Reference Image
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Cosmic Debris Particles
    const particles: Particle[] = Array.from({ length: 90 }, () => ({
      angle: Math.random() * Math.PI * 2,
      distance: 80 + Math.random() * Math.max(width, height) * 0.45,
      speed: 0.006 + Math.random() * 0.012,
      radialSpeed: 0.35 + Math.random() * 0.65,
      size: 0.8 + Math.random() * 2.2,
      alpha: 0.3 + Math.random() * 0.7,
      color: Math.random() > 0.4 ? "#e9d5ff" : Math.random() > 0.5 ? "#c084fc" : "#38bdf8",
    }));

    // Thunder / Lightning System
    let bolts: LightningBolt[] = [];
    let nextLightningTime = 0;

    const generateLightning = (cx: number, cy: number, holeR: number) => {
      const angle = Math.random() * Math.PI * 2;
      const startDist = holeR * (2.8 + Math.random() * 2.2);
      let curX = cx + Math.cos(angle) * startDist;
      let curY = cy + Math.sin(angle) * startDist;
      const targetDist = holeR * (0.95 + Math.random() * 0.2);
      const targetX = cx + Math.cos(angle + (Math.random() - 0.5) * 0.8) * targetDist;
      const targetY = cy + Math.sin(angle + (Math.random() - 0.5) * 0.8) * targetDist;

      const points = [{ x: curX, y: curY }];
      const steps = 14;
      const dx = (targetX - curX) / steps;
      const dy = (targetY - curY) / steps;

      for (let i = 1; i <= steps; i++) {
        const jitter = (1 - i / steps) * 45;
        curX += dx + (Math.random() - 0.5) * jitter;
        curY += dy + (Math.random() - 0.5) * jitter;
        points.push({ x: curX, y: curY });
      }

      bolts.push({
        points,
        alpha: 1.0,
        maxAlpha: 1.0,
        width: 1.5 + Math.random() * 2.5,
        color: Math.random() > 0.3 ? "#ffffff" : "#d8b4fe",
      });
    };

    let time = 0;

    const render = () => {
      time += 0.018;
      ctx.clearRect(0, 0, width, height);

      // Black Hole Singularity Center
      // Studio center, or Home hero center
      const cx = isStudio ? width * 0.5 : width * 0.78;
      const cy = isStudio ? height * 0.48 : height * 0.46;
      const holeR = isStudio ? Math.min(width, height) * 0.16 : Math.min(width, height) * 0.15;

      // 1. Celestial Crimson-Purple Nebula Atmosphere (Exact match to reference bottom-crimson glow)
      const crimsonNebula = ctx.createRadialGradient(cx, cy + holeR * 1.8, 20, cx, cy + holeR * 1.8, holeR * 5);
      crimsonNebula.addColorStop(0, "rgba(88, 8, 31, 0.45)");
      crimsonNebula.addColorStop(0.4, "rgba(40, 2, 18, 0.25)");
      crimsonNebula.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = crimsonNebula;
      ctx.fillRect(0, 0, width, height);

      const purpleNebula = ctx.createRadialGradient(cx, cy, holeR * 0.5, cx, cy, holeR * 4.2);
      purpleNebula.addColorStop(0, "rgba(80, 20, 130, 0.32)");
      purpleNebula.addColorStop(0.5, "rgba(30, 5, 55, 0.18)");
      purpleNebula.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = purpleNebula;
      ctx.fillRect(0, 0, width, height);

      // 2. Swirling Tendril Vortex (Artistic spiral whirlwind)
      ctx.save();
      ctx.translate(cx, cy);
      const spiralArms = 28;
      for (let i = 0; i < spiralArms; i++) {
        const armBaseAngle = (i / spiralArms) * Math.PI * 2 + time * 0.45;
        ctx.beginPath();
        for (let step = 0; step < 20; step++) {
          const progress = step / 20;
          const r = holeR * 0.95 + progress * (holeR * 2.8);
          const a = armBaseAngle + Math.pow(progress, 0.7) * 2.2;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (step === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = i % 2 === 0 ? "rgba(255, 255, 255, 0.22)" : "rgba(192, 132, 252, 0.18)";
        ctx.lineWidth = i % 3 === 0 ? 3.0 : 1.2;
        ctx.stroke();
      }
      ctx.restore();

      // 3. Orbiting Particles / Space Debris being sucked in
      for (const p of particles) {
        p.angle += p.speed;
        p.distance -= p.radialSpeed;
        if (p.distance <= holeR * 0.92) {
          p.distance = holeR * (2.4 + Math.random() * 2.5);
          p.angle = Math.random() * Math.PI * 2;
        }

        const px = cx + Math.cos(p.angle) * p.distance;
        const py = cy + Math.sin(p.angle) * p.distance;

        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
        ctx.globalAlpha = 1.0;
      }

      // 4. Pure Pitch-Black Event Horizon
      ctx.beginPath();
      ctx.arc(cx, cy, holeR * 0.94, 0, Math.PI * 2);
      ctx.fillStyle = "#010003";
      ctx.fill();

      // 5. Blazing White & Purple Photon Ring
      ctx.save();
      ctx.shadowColor = "#e9d5ff";
      ctx.shadowBlur = 32;
      ctx.beginPath();
      ctx.arc(cx, cy, holeR * 0.97, 0, Math.PI * 2);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.8;
      ctx.stroke();

      ctx.shadowColor = "#c084fc";
      ctx.shadowBlur = 48;
      ctx.beginPath();
      ctx.arc(cx, cy, holeR * 1.01, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(192, 132, 252, 0.85)";
      ctx.lineWidth = 4.2;
      ctx.stroke();
      ctx.restore();

      // 6. Branching Lightning / Thunder Arc Discharge
      if (Date.now() > nextLightningTime) {
        generateLightning(cx, cy, holeR);
        if (Math.random() > 0.4) generateLightning(cx, cy, holeR);
        nextLightningTime = Date.now() + 1800 + Math.random() * 2400;
      }

      ctx.save();
      for (let i = bolts.length - 1; i >= 0; i--) {
        const bolt = bolts[i];
        bolt.alpha -= 0.045;
        if (bolt.alpha <= 0) {
          bolts.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        bolt.points.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });

        ctx.shadowColor = "#c084fc";
        ctx.shadowBlur = 18;
        ctx.strokeStyle = bolt.color;
        ctx.globalAlpha = bolt.alpha;
        ctx.lineWidth = bolt.width;
        ctx.stroke();
      }
      ctx.restore();

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, [isStudio]);

  return (
    <>
      {/* 60 FPS Cosmic Void Canvas Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#030006]">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      {/* Black Hole Singularity Portal Transition Overlay */}
      {transitionState !== "idle" && (
        <div
          className={
            "fixed inset-0 z-[99999] pointer-events-none flex items-center justify-center transition-all duration-500 " +
            (transitionState === "sucking"
              ? "opacity-100 backdrop-blur-md bg-black/80"
              : "opacity-0 backdrop-blur-none bg-transparent")
          }
        >
          {/* Gravitational Shockwave Ring */}
          <div
            className={
              "w-[160vmax] h-[160vmax] rounded-full border-4 border-purple-400/80 shadow-[0_0_120px_rgba(192,132,252,1)] " +
              (transitionState === "sucking" ? "animate-voidSuckRing" : "animate-voidEmergeRing")
            }
          />
        </div>
      )}
    </>
  );
}
export default CosmicExperience;
