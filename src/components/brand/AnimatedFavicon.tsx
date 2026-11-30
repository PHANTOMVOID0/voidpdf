'use client';

import { useEffect } from 'react';

/**
 * Spinning black-hole favicon. Browsers like Chrome don't animate SVG favicons,
 * so we render frames to a 64x64 canvas and swap the <link rel="icon"> (~12 fps).
 * Pauses while the tab is hidden; falls back to /favicon.svg if canvas is unavailable.
 */
export default function AnimatedFavicon() {
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    document.querySelectorAll("link[rel~='icon'], link[rel='shortcut icon']").forEach((l) => l.remove());
    const link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/png';
    document.head.appendChild(link);

    const arm = (rot: number, alpha: number, flip: boolean) => {
      ctx.save();
      ctx.translate(32, 32);
      ctx.rotate(rot);
      ctx.translate(-32, -32);
      const g = ctx.createLinearGradient(8, 8, 56, 56);
      g.addColorStop(0, '#a78bfa');
      g.addColorStop(0.5, '#f472b6');
      g.addColorStop(1, '#22d3ee');
      ctx.strokeStyle = g;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (!flip) {
        ctx.moveTo(32, 4); ctx.bezierCurveTo(50, 6, 60, 22, 56, 36); ctx.bezierCurveTo(52, 50, 36, 58, 24, 54);
      } else {
        ctx.moveTo(32, 60); ctx.bezierCurveTo(14, 58, 4, 42, 8, 28); ctx.bezierCurveTo(12, 14, 28, 6, 40, 10);
      }
      ctx.stroke();
      ctx.restore();
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, 64, 64);
      ctx.fillStyle = '#05030d';
      ctx.beginPath();
      (ctx as any).roundRect ? (ctx as any).roundRect(0, 0, 64, 64, 14) : ctx.rect(0, 0, 64, 64);
      ctx.fill();
      const halo = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
      halo.addColorStop(0, '#000'); halo.addColorStop(0.46, '#000');
      halo.addColorStop(0.62, 'rgba(109,40,217,.85)'); halo.addColorStop(1, 'rgba(109,40,217,0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(32, 32, 30, 0, Math.PI * 2); ctx.fill();
      const a = (t / 5000) * Math.PI * 2;
      arm(a, 1, false); arm(a, 0.75, true);
      ctx.save();
      ctx.translate(32, 32); ctx.rotate(-(t / 2800) * Math.PI * 2);
      ctx.strokeStyle = '#c4b5fd'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.setLineDash([20, 12, 6, 12]);
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#000'; ctx.strokeStyle = 'rgba(221,214,254,.55)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(32, 32, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      link.href = canvas.toDataURL('image/png');
    };

    let timer: number | undefined;
    const start = () => { if (timer === undefined) timer = window.setInterval(() => draw(performance.now()), 85); };
    const stop = () => { if (timer !== undefined) { clearInterval(timer); timer = undefined; } };
    const onVis = () => (document.hidden ? stop() : start());
    draw(0); start();
    document.addEventListener('visibilitychange', onVis);
    return () => { stop(); document.removeEventListener('visibilitychange', onVis); link.remove(); };
  }, []);
  return null;
}
