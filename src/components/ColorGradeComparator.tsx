import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SlidersHorizontal, Eye } from 'lucide-react';
import { ColorGradeScene, SITE_CONFIG } from '../data/siteConfig';
import { soundEngine } from '../utils/soundEngine';

gsap.registerPlugin(ScrollTrigger);

interface ColorGradeComparatorProps {
  onHoverCursor: (label: string | null) => void;
}

export const ColorGradeComparator: React.FC<ColorGradeComparatorProps> = ({
  onHoverCursor,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const rawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const gradedCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const scopeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [splitPercent, setSplitPercent] = useState(52);
  const [isDragging, setIsDragging] = useState(false);

  const scene: ColorGradeScene = SITE_CONFIG.colorScenes[activeSceneIdx];

  // Scroll-triggered subtle reveal & initial automated sweep
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!sectionRef.current || !frameRef.current) return;
      gsap.fromTo(
        frameRef.current,
        { y: 50, opacity: 0.2, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            end: 'top 30%',
            scrub: 0.7,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Render synchronized RAW (LOG) and Graded (Hollywood) canvases
  useEffect(() => {
    if (scene.rawImageUrl && scene.gradedImageUrl) return;
    const rawCanvas = rawCanvasRef.current;
    const gradedCanvas = gradedCanvasRef.current;
    const scopeCanvas = scopeCanvasRef.current;
    if (!rawCanvas || !gradedCanvas) return;

    const rawCtx = rawCanvas.getContext('2d');
    const gradedCtx = gradedCanvas.getContext('2d');
    const scopeCtx = scopeCanvas?.getContext('2d') ?? null;
    if (!rawCtx || !gradedCtx) return;

    let raf = 0;
    const start = performance.now();

    const drawFrame = (
      ctx: CanvasRenderingContext2D,
      w: number,
      h: number,
      t: number,
      isGraded: boolean
    ) => {
      // Base exposure: LOG is lifted/flat grey; Graded is deep cinema black
      ctx.fillStyle = isGraded ? '#050507' : '#2a2d33';
      ctx.fillRect(0, 0, w, h);

      if (scene.variant === 'neon-street') {
        // Atmospheric night street / rain reflections
        const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
        if (isGraded) {
          sky.addColorStop(0, '#040508');
          sky.addColorStop(0.65, '#19080c');
          sky.addColorStop(1, '#3b0910');
        } else {
          sky.addColorStop(0, '#44484f');
          sky.addColorStop(1, '#686b72');
        }
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h * 0.65);

        // City / set monoliths
        const buildings = [0.08, 0.22, 0.36, 0.62, 0.76, 0.88];
        buildings.forEach((bx, idx) => {
          const bw = w * (0.09 + (idx % 2) * 0.03);
          const bh = h * (0.28 + ((idx * 17) % 5) * 0.06);
          ctx.fillStyle = isGraded ? '#0b0c10' : '#4d5056';
          ctx.fillRect(w * bx, h * 0.65 - bh, bw, bh);

          // Rim edge light
          ctx.fillStyle = isGraded
            ? idx % 2 === 0
              ? 'rgba(229, 9, 20, 0.85)'
              : 'rgba(244, 244, 246, 0.45)'
            : 'rgba(195, 198, 204, 0.35)';
          ctx.fillRect(w * bx, h * 0.65 - bh, 2, bh);
        });

        // Subject car / figure silhouette in center
        const cx = w * 0.5 + Math.sin(t * 0.7) * 14;
        const cy = h * 0.62;
        const glow = ctx.createRadialGradient(cx, cy - 20, 10, cx, cy, w * 0.28);
        if (isGraded) {
          glow.addColorStop(0, 'rgba(255, 30, 45, 0.55)');
          glow.addColorStop(0.5, 'rgba(229, 9, 20, 0.16)');
          glow.addColorStop(1, 'rgba(0,0,0,0)');
        } else {
          glow.addColorStop(0, 'rgba(180, 180, 185, 0.3)');
          glow.addColorStop(1, 'rgba(60, 62, 68, 0)');
        }
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        // Wet asphalt reflection
        const floor = ctx.createLinearGradient(0, h * 0.65, 0, h);
        floor.addColorStop(0, isGraded ? '#110608' : '#3d4047');
        floor.addColorStop(1, isGraded ? '#050506' : '#2f3238');
        ctx.fillStyle = floor;
        ctx.fillRect(0, h * 0.65, w, h * 0.35);

        // Anamorphic headlights
        for (const side of [-1, 1]) {
          const lx = cx + side * 56;
          const ly = cy + 6;
          ctx.fillStyle = isGraded ? '#ffffff' : '#d2d4d8';
          ctx.beginPath();
          ctx.arc(lx, ly, isGraded ? 5 : 4, 0, Math.PI * 2);
          ctx.fill();

          if (isGraded) {
            const streak = ctx.createLinearGradient(lx - 140, ly, lx + 140, ly);
            streak.addColorStop(0, 'rgba(229,9,20,0)');
            streak.addColorStop(0.5, 'rgba(255,40,55,0.75)');
            streak.addColorStop(1, 'rgba(229,9,20,0)');
            ctx.fillStyle = streak;
            ctx.fillRect(lx - 140, ly - 1.5, 280, 3);
          }
        }
      } else if (scene.variant === 'studio-portrait') {
        // Dramatic studio rim-lighting silhouette
        const cx = w * 0.5;
        const cy = h * 0.48;
        const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, w * 0.55);
        if (isGraded) {
          bg.addColorStop(0, 'rgba(229, 9, 20, 0.42)');
          bg.addColorStop(0.45, 'rgba(24, 26, 34, 0.85)');
          bg.addColorStop(1, '#040406');
        } else {
          bg.addColorStop(0, '#72757c');
          bg.addColorStop(1, '#3d4047');
        }
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Volumetric softbox beams
        ctx.save();
        ctx.translate(cx + Math.sin(t * 0.5) * 18, cy);
        ctx.fillStyle = isGraded ? '#090a0d' : '#4a4d54';
        ctx.beginPath();
        ctx.arc(0, -34, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-78, 120);
        ctx.quadraticCurveTo(0, 10, 78, 120);
        ctx.closePath();
        ctx.fill();

        // Rim highlight edge
        ctx.strokeStyle = isGraded
          ? 'rgba(255, 45, 58, 0.95)'
          : 'rgba(205, 207, 212, 0.45)';
        ctx.lineWidth = isGraded ? 3 : 2;
        ctx.beginPath();
        ctx.arc(0, -34, 49, -Math.PI * 0.85, Math.PI * 0.15);
        ctx.stroke();
        ctx.restore();
      } else {
        // Anamorphic horizon / desert sunset
        const horizon = h * 0.54;
        const sky = ctx.createLinearGradient(0, 0, 0, horizon);
        if (isGraded) {
          sky.addColorStop(0, '#06070a');
          sky.addColorStop(0.6, '#23090d');
          sky.addColorStop(1, '#a9101c');
        } else {
          sky.addColorStop(0, '#50545c');
          sky.addColorStop(1, '#85888f');
        }
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, horizon);

        // Sun disc
        const sunX = w * 0.5 + Math.cos(t * 0.3) * 24;
        const sunY = horizon - 28;
        ctx.fillStyle = isGraded ? '#ff3a44' : '#b8bbc2';
        ctx.beginPath();
        ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
        ctx.fill();

        // Dunes
        ctx.fillStyle = isGraded ? '#070709' : '#45484f';
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, horizon + 12);
        ctx.quadraticCurveTo(w * 0.3, horizon - 24, w * 0.65, horizon + 20);
        ctx.quadraticCurveTo(w * 0.85, horizon + 36, w, horizon - 4);
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
      }

      // Film contrast & vignette on Graded side
      if (isGraded) {
        const vig = ctx.createRadialGradient(
          w * 0.5,
          h * 0.5,
          w * 0.25,
          w * 0.5,
          h * 0.5,
          w * 0.72
        );
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(0,0,0,0.68)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);
      }
    };

    const drawWaveform = (t: number) => {
      if (!scopeCanvas || !scopeCtx) return;
      const w = scopeCanvas.width;
      const h = scopeCanvas.height;
      scopeCtx.fillStyle = '#08090c';
      scopeCtx.fillRect(0, 0, w, h);

      // Grid lines (IRE 0 - 100)
      scopeCtx.strokeStyle = 'rgba(255,255,255,0.08)';
      scopeCtx.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        const y = (h / 4) * i;
        scopeCtx.beginPath();
        scopeCtx.moveTo(0, y);
        scopeCtx.lineTo(w, y);
        scopeCtx.stroke();
      }

      const splitX = (splitPercent / 100) * w;
      for (let x = 0; x < w; x += 4) {
        const gradedSide = x >= splitX;
        const n = Math.sin(x * 0.05 + t * 2) * 0.5 + 0.5;
        const spread = gradedSide ? 0.78 : 0.34;
        const center = gradedSide ? h * 0.52 : h * 0.48;
        const barH = Math.max(4, n * h * spread);

        scopeCtx.fillStyle = gradedSide
          ? 'rgba(229, 9, 20, 0.75)'
          : 'rgba(180, 185, 195, 0.45)';
        scopeCtx.fillRect(x, center - barH / 2, 2, barH);
      }
    };

    const render = (now: number) => {
      const t = (now - start) * 0.001;
      const w = 960;
      const h = 480;
      if (rawCanvas.width !== w) {
        rawCanvas.width = w;
        rawCanvas.height = h;
        gradedCanvas.width = w;
        gradedCanvas.height = h;
      }
      drawFrame(rawCtx, w, h, t, false);
      drawFrame(gradedCtx, w, h, t, true);
      drawWaveform(t);
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [scene, splitPercent]);

  const updateSplitFromClientX = (clientX: number) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.max(4, Math.min(96, pct)));
  };

  return (
    <section
      id="color-grading"
      ref={sectionRef}
      className="relative py-24 sm:py-32 px-5 sm:px-10 bg-[#050506] border-t border-white/10 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.25em] text-[#E50914] mb-2">
              <Eye className="w-3.5 h-3.5" />
              <span>CENA 03 // LABORATÓRIO DE COR (DAVINCI DI)</span>
            </div>
            <h2 className="font-display text-4xl sm:text-6xl md:text-7xl tracking-[0.04em] text-[#F4F4F6] leading-none">
              RAW LOG <span className="text-[#E50914]">VS</span> HOLLYWOOD
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-400 max-w-2xl">
              Arraste o divisor pela cena — no mouse ou com o dedo no celular —
              para comparar o arquivo bruto direto do sensor com a finalização
              cinematográfica.
            </p>
          </div>

          {/* Scene Selector Tabs */}
          <div className="flex flex-wrap gap-2">
            {SITE_CONFIG.colorScenes.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => {
                  soundEngine.playShutter();
                  setActiveSceneIdx(idx);
                }}
                className={`px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] border transition-all ${
                  idx === activeSceneIdx
                    ? 'border-[#E50914] bg-[#E50914]/15 text-white shadow-[0_0_20px_rgba(229,9,20,0.25)]'
                    : 'border-white/10 bg-[#0D0E12] text-zinc-400 hover:border-white/30'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Split Comparison Frame */}
        <div
          ref={frameRef}
          onPointerDown={(e) => {
            setIsDragging(true);
            e.currentTarget.setPointerCapture(e.pointerId);
            updateSplitFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (isDragging || e.pointerType === 'mouse') {
              updateSplitFromClientX(e.clientX);
            }
          }}
          onPointerUp={() => setIsDragging(false)}
          onMouseEnter={() => onHoverCursor('⇆ ARRASTAR LUT')}
          onMouseLeave={() => {
            setIsDragging(false);
            onHoverCursor(null);
          }}
          className="relative aspect-[16/9] sm:aspect-[21/9] w-full border border-white/15 bg-black overflow-hidden select-none touch-none cursor-ew-resize shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
        >
          {/* RIGHT LAYER: Color Graded Hollywood */}
          {scene.gradedImageUrl ? (
            <img
              src={scene.gradedImageUrl}
              alt="Color Graded"
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <canvas
              ref={gradedCanvasRef}
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}

          {/* LEFT LAYER: Clipped RAW / LOG */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
          >
            {scene.rawImageUrl ? (
              <img
                src={scene.rawImageUrl}
                alt="Camera RAW Log"
                className="w-full h-full object-cover"
              />
            ) : (
              <canvas
                ref={rawCanvasRef}
                className="w-full h-full object-cover"
              />
            )}
          </div>

          {/* Left / Right Labels */}
          <div className="absolute top-4 left-4 z-20 pointer-events-none bg-black/75 border border-white/15 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-zinc-300">
            SENSOR RAW // LOG-C4
          </div>
          <div className="absolute top-4 right-4 z-20 pointer-events-none bg-[#E50914]/90 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.18em] text-white shadow-[0_0_20px_rgba(229,9,20,0.5)]">
            {scene.lutName}
          </div>

          {/* Optical Divider Line & Handle */}
          <div
            className="absolute top-0 bottom-0 z-30 w-0.5 bg-[#E50914] shadow-[0_0_16px_#E50914] pointer-events-none"
            style={{ left: `${splitPercent}%` }}
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0D0E12]/95 border-2 border-[#E50914] flex items-center justify-center shadow-[0_0_24px_rgba(229,9,20,0.6)]">
              <SlidersHorizontal className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>

        {/* Live RGB Waveform Monitor Bar */}
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-[#0D0E12] border border-white/10 p-4">
          <div className="lg:col-span-5 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] tracking-[0.15em]">
            <span className="text-zinc-400">{scene.cameraSpec}</span>
            <span className="text-[#E50914] font-bold">
              EXP {scene.exposure}
            </span>
            <span className="text-zinc-300">
              MIX: {Math.round(splitPercent)}% / {Math.round(100 - splitPercent)}%
            </span>
          </div>

          <div className="lg:col-span-7">
            <canvas
              ref={scopeCanvasRef}
              width={480}
              height={54}
              className="w-full h-[54px] border border-white/10 block"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
