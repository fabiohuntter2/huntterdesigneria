import React, { useEffect, useRef } from 'react';
import { DemoScenePreset } from '../data/siteConfig';

interface CinemaCanvasProps {
  preset: DemoScenePreset;
  videoUrl?: string | null;
  active?: boolean;
  className?: string;
  scrollIntensity?: number;
}

/**
 * Renderiza um <video> real quando `videoUrl` for informado no siteConfig.ts,
 * ou gera uma cena cinematográfica procedural em tempo real (estilo Hollywood / ARRI / RED)
 * enquanto estiver no modo demo.
 */
export const CinemaCanvas: React.FC<CinemaCanvasProps> = ({
  preset,
  videoUrl,
  active = true,
  className = '',
  scrollIntensity = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const intensityRef = useRef(scrollIntensity);

  useEffect(() => {
    intensityRef.current = scrollIntensity;
  }, [scrollIntensity]);

  useEffect(() => {
    if (videoUrl) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let startTime = performance.now();

    const particles = Array.from({ length: 42 }, (_, i) => ({
      x: (i * 0.137) % 1,
      y: (i * 0.293) % 1,
      speed: 0.08 + ((i * 19) % 10) * 0.015,
      size: 0.7 + (i % 4) * 0.75,
      alpha: 0.15 + (i % 5) * 0.12,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(320, Math.floor(rect.width * dpr));
      height = Math.max(180, Math.floor(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const drawScene = (now: number) => {
      const t = (now - startTime) * 0.001;
      const boost = Math.min(1.5, Math.abs(intensityRef.current));

      // Base deep cinema exposure
      ctx.fillStyle = '#050507';
      ctx.fillRect(0, 0, width, height);

      if (preset === 'hero') {
        // Volumetric spotlight + red anamorphic lens flare + dramatic silhouettes
        const beamX = width * (0.5 + Math.sin(t * 0.35) * 0.14);
        const beamY = height * (0.44 + Math.cos(t * 0.25) * 0.05);

        const rad = ctx.createRadialGradient(
          beamX,
          beamY,
          width * 0.02,
          beamX,
          beamY,
          width * 0.65
        );
        rad.addColorStop(0, 'rgba(255, 45, 58, 0.36)');
        rad.addColorStop(0.25, 'rgba(229, 9, 20, 0.14)');
        rad.addColorStop(0.6, 'rgba(22, 26, 36, 0.28)');
        rad.addColorStop(1, 'rgba(5, 5, 7, 1)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, width, height);

        // Moving steel light shafts (camera dolly illusion)
        for (let i = 0; i < 5; i++) {
          const x = ((t * 0.04 + i * 0.22) % 1.2 - 0.1) * width;
          const grad = ctx.createLinearGradient(x - 120, 0, x + 120, height);
          grad.addColorStop(0, 'rgba(255,255,255,0)');
          grad.addColorStop(0.5, `rgba(220, 225, 240, ${0.035 + boost * 0.03})`);
          grad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(x - 90, 0);
          ctx.lineTo(x + 160, 0);
          ctx.lineTo(x + 40, height);
          ctx.lineTo(x - 210, height);
          ctx.closePath();
          ctx.fill();
        }

        // Anamorphic horizontal streak
        const streakY = height * (0.46 + Math.sin(t * 0.4) * 0.03);
        const streak = ctx.createLinearGradient(0, streakY, width, streakY);
        streak.addColorStop(0, 'rgba(229, 9, 20, 0)');
        streak.addColorStop(0.35, 'rgba(229, 9, 20, 0.15)');
        streak.addColorStop(0.5, 'rgba(255, 235, 235, 0.72)');
        streak.addColorStop(0.65, 'rgba(229, 9, 20, 0.15)');
        streak.addColorStop(1, 'rgba(229, 9, 20, 0)');
        ctx.fillStyle = streak;
        ctx.fillRect(0, streakY - 1.5, width, 3);
      } else if (preset === 'automotive') {
        // High-speed asphalt tunnel + crimson taillight ribbons
        const horizonY = height * 0.56;
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, '#07080c');
        sky.addColorStop(0.55, '#17080b');
        sky.addColorStop(1, '#050506');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);

        // Perspective tunnel ribs
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 12; i++) {
          const p = ((t * (0.55 + boost * 0.4) + i / 12) % 1);
          const scale = Math.pow(p, 2.2);
          const rx = width * 0.5 * (1 - scale * 0.9);
          const rw = width * scale * 1.1;
          const ry = horizonY - height * 0.35 * scale;
          const rh = height * 0.7 * scale;
          ctx.strokeRect(rx, ry, rw, rh);
        }

        // Twin red laser taillight trails
        for (let trail = -1; trail <= 1; trail += 2) {
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(255, 24, 38, 0.85)';
          ctx.lineWidth = 3.5;
          ctx.moveTo(width * 0.5 + trail * 18, horizonY);
          const sway = Math.sin(t * 2.2) * 35;
          ctx.bezierCurveTo(
            width * 0.5 + trail * 90 + sway,
            horizonY + height * 0.1,
            width * 0.5 + trail * 210,
            horizonY + height * 0.25,
            width * 0.5 + trail * width * 0.42,
            height
          );
          ctx.stroke();
        }
      } else if (preset === 'music') {
        // Stage volumetric strobes & silhouette prism
        const beat = Math.pow(Math.abs(Math.sin(t * 2.4)), 4);
        const bg = ctx.createRadialGradient(
          width * 0.5,
          height * 0.35,
          10,
          width * 0.5,
          height * 0.45,
          width * 0.75
        );
        bg.addColorStop(0, `rgba(229, 9, 20, ${0.28 + beat * 0.35})`);
        bg.addColorStop(0.45, 'rgba(30, 34, 46, 0.42)');
        bg.addColorStop(1, '#050506');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        // Sweeping stage spotlights
        for (let i = 0; i < 4; i++) {
          const angle = Math.sin(t * 0.9 + i * 1.4) * 0.45;
          const originX = width * (0.2 + i * 0.2);
          ctx.save();
          ctx.translate(originX, 0);
          ctx.rotate(angle);
          const cone = ctx.createLinearGradient(0, 0, 0, height * 1.1);
          cone.addColorStop(0, `rgba(255,255,255,${0.14 + beat * 0.1})`);
          cone.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = cone;
          ctx.beginPath();
          ctx.moveTo(-12, 0);
          ctx.lineTo(12, 0);
          ctx.lineTo(120, height * 1.1);
          ctx.lineTo(-120, height * 1.1);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      } else if (preset === 'luxury') {
        // Brushed titanium geometric monolith with crimson rim light
        const cx = width * 0.5;
        const cy = height * 0.5;
        const ringR = Math.min(width, height) * 0.27;

        const glow = ctx.createRadialGradient(cx, cy, ringR * 0.2, cx, cy, ringR * 2.2);
        glow.addColorStop(0, 'rgba(229, 9, 20, 0.28)');
        glow.addColorStop(0.5, 'rgba(180, 190, 210, 0.08)');
        glow.addColorStop(1, '#050506');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.18);
        ctx.strokeStyle = 'rgba(244, 244, 246, 0.32)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-ringR, -ringR, ringR * 2, ringR * 2);
        ctx.rotate(Math.PI / 4);
        ctx.strokeStyle = 'rgba(229, 9, 20, 0.7)';
        ctx.strokeRect(-ringR * 0.78, -ringR * 0.78, ringR * 1.56, ringR * 1.56);
        ctx.restore();
      } else if (preset === 'documentary') {
        // Aerial coastal horizon & sunset/crimson atmospheric bands
        const horizon = height * 0.55;
        const sky = ctx.createLinearGradient(0, 0, 0, horizon);
        sky.addColorStop(0, '#07080b');
        sky.addColorStop(0.7, '#1d1e24');
        sky.addColorStop(1, '#4a1418');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, horizon);

        // Layered mountain / dune silhouettes with parallax motion
        for (let layer = 0; layer < 3; layer++) {
          ctx.beginPath();
          ctx.moveTo(0, height);
          for (let x = 0; x <= width; x += 24) {
            const y =
              horizon +
              layer * 28 +
              Math.sin(x * 0.008 + t * (0.3 + layer * 0.15) + layer) * (22 - layer * 5);
            ctx.lineTo(x, y);
          }
          ctx.lineTo(width, height);
          ctx.closePath();
          ctx.fillStyle = layer === 0 ? '#111216' : layer === 1 ? '#0b0c0f' : '#050506';
          ctx.fill();
        }
      } else {
        // Sci-fi laser grid + orbital scanner
        ctx.strokeStyle = 'rgba(229, 9, 20, 0.25)';
        ctx.lineWidth = 1;
        const step = 34;
        const offset = (t * 28) % step;
        for (let x = 0; x < width; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, height * 0.48);
          ctx.lineTo((x - width * 0.5) * 2.2 + width * 0.5, height);
          ctx.stroke();
        }
        for (let y = height * 0.48 + offset; y < height; y += step * 0.75) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
      }

      // Atmospheric floating dust/embers common to cinema sets
      for (const p of particles) {
        const px = ((p.x + t * p.speed * 0.12) % 1) * width;
        const py = ((p.y - t * p.speed * 0.09 + 10) % 1) * height;
        ctx.fillStyle = `rgba(255, 225, 225, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Filmic vignette
      const vig = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        width * 0.25,
        width * 0.5,
        height * 0.5,
        width * 0.75
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(5,5,6,0.78)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);

      if (active) {
        rafId = requestAnimationFrame(drawScene);
      }
    };

    if (active) {
      rafId = requestAnimationFrame(drawScene);
    } else {
      drawScene(startTime);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [preset, videoUrl, active]);

  if (videoUrl) {
    return (
      <video
        src={videoUrl}
        autoPlay
        muted
        loop
        playsInline
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className={`w-full h-full block ${className}`}
      aria-hidden="true"
    />
  );
};
