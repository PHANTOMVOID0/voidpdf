"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

type Stage = "idle" | "sucking" | "emerging";

interface CosmicPortalValue {
  stage: Stage;
  /** Navigate with the black-hole transition (use instead of router.push). */
  navigate: (href: string) => void;
}

const CosmicContext = createContext<CosmicPortalValue>({
  stage: "idle",
  navigate: (href: string) => {
    if (typeof window !== "undefined") window.location.assign(href);
  },
});

export const useCosmicPortal = () => useContext(CosmicContext);

const SUCK_DELAY_MS = 460;
const SAFETY_MS = 4500;

export function CosmicPortalProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [stage, setStage] = useState<Stage>("idle");
  const previousPathRef = useRef(pathname);
  const safetyRef = useRef<number | null>(null);

  // Suck the page in, then push the route after the implosion.
  const navigate = useCallback(
    (href: string) => {
      setStage("sucking");

      window.setTimeout(() => {
        router.push(href);
      }, SUCK_DELAY_MS);

      // If the route never changes (same path / failed), bring the page back.
      if (safetyRef.current !== null) window.clearTimeout(safetyRef.current);
      safetyRef.current = window.setTimeout(() => {
        setStage((s) => (s === "sucking" ? "idle" : s));
      }, SAFETY_MS);
    },
    [router]
  );

  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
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

      const isTargetTool = href.includes("/tools");
      const isTargetStudio = href.includes("/studio");
      const isCurrentTool = pathname?.includes("/tools");
      const isCurrentStudio = pathname?.includes("/studio");

      if (isTargetTool || isTargetStudio || isCurrentTool || isCurrentStudio || href === "/" || href.endsWith("/en")) {
        e.preventDefault();
        e.stopPropagation();
        navigate(href);
      }
    };

    document.addEventListener("click", handleGlobalClick, true);
    return () => document.removeEventListener("click", handleGlobalClick, true);
  }, [pathname, navigate]);

  useEffect(() => {
    if (previousPathRef.current !== pathname) {
      previousPathRef.current = pathname;
      if (safetyRef.current !== null) {
        window.clearTimeout(safetyRef.current);
        safetyRef.current = null;
      }
      setStage("emerging");
      const timer = setTimeout(() => {
        setStage("idle");
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  return (
    <CosmicContext.Provider value={{ stage, navigate }}>
      <div
        className={
          "relative z-10 transition-transform " +
          (stage === "sucking"
            ? "void-implosion-active"
            : stage === "emerging"
            ? "void-explosion-active"
            : "")
        }
      >
        {children}
      </div>

      {stage !== "idle" && (
        <div
          className={
            "fixed inset-0 z-[9999999] pointer-events-none flex items-center justify-center overflow-hidden transition-all " +
            (stage === "sucking" ? "bg-black/60 duration-400" : "bg-transparent duration-700")
          }
        >
          <div
            className={
              "rounded-full " +
              (stage === "sucking" ? "animate-shockwaveSuck" : "animate-shockwaveBurst")
            }
          />
        </div>
      )}
    </CosmicContext.Provider>
  );
}
export default CosmicPortalProvider;
