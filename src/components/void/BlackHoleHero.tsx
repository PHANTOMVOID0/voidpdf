'use client';

import React, { useEffect, useRef } from 'react';

export default function BlackHoleHero() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 580);

    const handleResize = () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };
    window.addEventListener('resize', handleResize);

    // Particle simulation settings
    const PARTICLE_COUNT = 320;
    const particles: Particle[] = [];
    const centerX = () => width / 2;
    const centerY = () => height / 2;
    const blackHoleRadius = 55;

    let mouseX = centerX();
    let mouseY = centerY();

    class Particle {
      angle: number;
      distance: number;
      speed: number;
      size: number;
      color: string;
      alpha: number;

      constructor() {
        this.angle = Math.random() * Math.PI * 2;
        this.distance = blackHoleRadius + 30 + Math.random() * 260;
        this.speed = (0.008 + Math.random() * 0.015) * (180 / this.distance);
        this.size = Math.random() * 2.2 + 0.6;
        this.alpha = Math.random() * 0.8 + 0.2;

        // Accretion disk palette: Neon Void Violet, Electric Cyan, and Event-Horizon White
        const colors = [
          'rgba(168, 85, 247,',  // Purple-500
          'rgba(139, 92, 246,',  // Violet-500
          'rgba(56, 189, 248,',  // Cyan-400
          'rgba(244, 244, 245,',  // Zinc-100
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.angle += this.speed;
        this.distance -= 0.12; // Particles slowly pulled into singularity

        if (this.distance < blackHoleRadius + 5) {
          // Respawn at outer edge of disk
          this.distance = blackHoleRadius + 180 + Math.random() * 120;
          this.speed = (0.008 + Math.random() * 0.015) * (180 / this.distance);
        }
      }

      draw(c: CanvasRenderingContext2D, cX: number, cY: number) {
        // Relativistic elliptical tilt to give disk 3D perspective
        const x = cX + Math.cos(this.angle) * this.distance;
        const y = cY + Math.sin(this.angle) * (this.distance * 0.38);

        c.beginPath();
        c.arc(x, y, this.size, 0, Math.PI * 2);
        c.fillStyle = `${this.color} ${this.alpha})`;
        c.shadowColor = 'rgba(168, 85, 247, 0.8)';
        c.shadowBlur = 8;
        c.fill();
      }
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(new Particle());
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle gravitational shift toward cursor
      const cX = centerX() + (mouseX - centerX()) * 0.04;
      const cY = centerY() + (mouseY - centerY()) * 0.04;

      // 1. Accretion Disk Ambient Glow (Deep Violet & Cyan Nebular aura)
      const auraGradient = ctx.createRadialGradient(cX, cY, blackHoleRadius, cX, cY, 340);
      auraGradient.addColorStop(0, 'rgba(147, 51, 234, 0.25)'); // Violet aura
      auraGradient.addColorStop(0.3, 'rgba(79, 70, 229, 0.12)'); // Indigo
      auraGradient.addColorStop(0.7, 'rgba(6, 182, 212, 0.04)'); // Cyan haze
      auraGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = auraGradient;
      ctx.fillRect(0, 0, width, height);

      // 2. Render Swirling Accretion Particles
      particles.forEach((p) => {
        p.update();
        p.draw(ctx, cX, cY);
      });

      // 3. Gravitational Lensing Halo (Photon Sphere Ring)
      ctx.beginPath();
      ctx.arc(cX, cY, blackHoleRadius + 6, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(216, 180, 254, 0.6)'; // Violet photon glow
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = 25;
      ctx.stroke();

      // 4. The Event Horizon (The Singularity - 100% Void)
      ctx.beginPath();
      ctx.arc(cX, cY, blackHoleRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 30;
      ctx.fill();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };
    canvas.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="relative w-full h-[520px] overflow-hidden flex items-center justify-center bg-black select-none">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-auto" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#020205] via-transparent to-transparent pointer-events-none" />
    </div>
  );
}