'use client';

import React from 'react';

export function CosmicBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden bg-[#020205]">
      {/* 1. Pulsing Ambient Nebular Gradient Orbs */}
      <div className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-purple-600/15 rounded-full blur-[140px] animate-pulse duration-7000" />
      <div className="absolute top-1/3 -right-32 w-[550px] h-[550px] bg-cyan-500/10 rounded-full blur-[150px] animate-pulse duration-10000 delay-1000" />
      <div className="absolute -bottom-32 left-1/3 w-[650px] h-[650px] bg-violet-600/15 rounded-full blur-[160px] animate-pulse duration-8000 delay-2000" />
      
      {/* 2. Cyberpunk Matrix Star/Grid Texture Overlay */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `radial-gradient(rgba(255, 255, 255, 0.4) 1px, transparent 1px)`,
          backgroundSize: '28px 28px',
        }}
      />

      {/* 3. Deep Radial Vignette */}
      <div className="absolute inset-0 bg-radial-vignette pointer-events-none" />
    </div>
  );
}
