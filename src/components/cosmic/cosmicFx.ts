/**
 * Tiny shared state for the black-hole transition.
 *
 * The provider (page content) and the canvas (the Grand Black Hole) live in
 * different parts of the tree. They talk through this store instead of React
 * state, so a transition never triggers a React re-render and every frame is
 * driven by the compositor / requestAnimationFrame only.
 */

export type CosmicPhase = "idle" | "suck" | "hold" | "throw";

/** Page is pulled into the singularity. */
export const SUCK_MS = 240;
/** New page is thrown out of the singularity. */
export const THROW_MS = 280;

type Listener = (phase: CosmicPhase) => void;

const listeners = new Set<Listener>();

export const cosmicFx = {
  phase: "idle" as CosmicPhase,
  /** performance.now() timestamp of the last phase change. */
  since: 0,
  set(phase: CosmicPhase) {
    this.phase = phase;
    this.since = typeof performance !== "undefined" ? performance.now() : 0;
    listeners.forEach((listener) => listener(phase));
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
