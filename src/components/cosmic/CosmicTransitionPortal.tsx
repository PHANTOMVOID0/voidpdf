"use client";

import React, { useEffect, useState, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

export function CosmicTransitionPortal() {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [stage, setStage] = useState<"idle" | "sucking" | "emerging">("idle");
  const previousPathRef = useRef(pathname);

  // Intercept navigation to play game-intro singularity suck
  useEffect(() => {
    const handleNavigation = (e: MouseEvent) => {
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

      // Trigger animation on navigation between tools, studio, and home
      e.preventDefault();
      e.stopPropagation();

      setStage("sucking");

      // Give 520ms for the entire workspace to be sucked into the black hole
      setTimeout(() => {
        router.push(href);
      }, 520);
    };

    document.addEventListener("click", handleNavigation, true);
    return () => document.removeEventListener("click", handleNavigation, true);
  }, [pathname, router]);

  // When route changes, burst out of the singularity
  useEffect(() => {
    if (previousPathRef.current !== pathname) {
      previousPathRef.current = pathname;
      setStage("emerging");
      const timer = setTimeout(() => {
        setStage("idle");
      }, 680);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  if (stage === "idle") return null;

  return (
    <div
      className={
        "fixed inset-0 z-[999999] pointer-events-none flex items-center justify-center overflow-hidden transition-all " +
        (stage === "sucking"
          ? "bg-black/85 backdrop-blur-lg duration-500"
          : "bg-transparent backdrop-blur-none duration-700")
      }
    >
      {/* Central Singularity Vortex Flare */}
      <div
        className={
          "relative flex items-center justify-center " +
          (stage === "sucking" ? "animate-singularitySuck" : "animate-singularityEmerge")
        }
      >
        {/* Shockwave Rings */}
        <div className="w-[140vmax] h-[140vmax] rounded-full border-[6px] border-purple-400/90 shadow-[0_0_150px_rgba(192,132,252,1)]" />
        <div className="absolute w-[90vmax] h-[90vmax] rounded-full border-[3px] border-cyan-400/70 shadow-[0_0_100px_rgba(56,189,248,0.9)] animate-spin" />
        <div className="absolute w-[40vmax] h-[40vmax] rounded-full bg-gradient-to-r from-purple-600 via-rose-500 to-indigo-600 blur-3xl opacity-80" />
      </div>
    </div>
  );
}
export default CosmicTransitionPortal;
