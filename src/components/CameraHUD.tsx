import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, ArrowUpRight } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { soundEngine } from '../utils/soundEngine';

interface CameraHUDProps {
  scrollProgress: number;
  scrollVelocity: number;
  activeSceneLabel: string;
  cursorLabel: string | null;
  onScrollToSection: (id: string) => void;
}

function formatTimecode(progress: number): string {
  const totalFrames = Math.floor(progress * 24 * 60); // 60s virtual reel
  const frames = totalFrames % 24;
  const totalSeconds = Math.floor(totalFrames / 24);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  return `01:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(
    2,
    '0'
  )}:${String(frames).padStart(2, '0')}`;
}

export const CameraHUD: React.FC<CameraHUDProps> = ({
  scrollProgress,
  scrollVelocity,
  activeSceneLabel,
  cursorLabel,
  onScrollToSection,
}) => {
  const [audioOn, setAudioOn] = useState(false);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [isPointerFine, setIsPointerFine] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => {
      setIsPointerFine(mq.matches);
      if (mq.matches) {
        document.body.classList.add('custom-cursor-enabled');
      } else {
        document.body.classList.remove('custom-cursor-enabled');
      }
    };
    update();
    mq.addEventListener('change', update);
    return () => {
      mq.removeEventListener('change', update);
      document.body.classList.remove('custom-cursor-enabled');
    };
  }, []);

  useEffect(() => {
    if (!isPointerFine) return;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currX = targetX;
    let currY = targetY;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const animate = () => {
      currX += (targetX - currX) * 0.22;
      currY += (targetY - currY) * 0.22;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currX}px, ${currY}px, 0)`;
      }
      raf = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    raf = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [isPointerFine]);

  const handleToggleAudio = () => {
    const next = soundEngine.toggle();
    setAudioOn(next);
  };

  // Letterbox bars subtly open/close based on scroll velocity & progress
  const letterboxHeight = Math.min(28, 14 + Math.abs(scrollVelocity) * 0.35);

  return (
    <>
      {/* Film Grain & Subtle Scanline Overlay */}
      <div className="fixed inset-0 z-[70] pointer-events-none film-grain opacity-[0.045] mix-blend-screen" />
      <div className="fixed inset-0 z-[69] pointer-events-none cinema-scanlines opacity-[0.14]" />

      {/* Top & Bottom Cinemascope Letterbox Bars */}
      <div
        className="fixed top-0 left-0 right-0 z-[55] bg-[#050506]/95 border-b border-white/10 pointer-events-none transition-[height] duration-150"
        style={{ height: `${letterboxHeight}px` }}
      />
      <div
        className="fixed bottom-0 left-0 right-0 z-[55] bg-[#050506]/95 border-t border-white/10 pointer-events-none transition-[height] duration-150"
        style={{ height: `${letterboxHeight}px` }}
      />

      {/* Top Camera HUD Bar */}
      <header className="fixed top-4 sm:top-5 left-0 right-0 z-[60] px-4 sm:px-8 pointer-events-none">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3">
          {/* Left: Brand + REC Tally */}
          <div className="pointer-events-auto flex items-center gap-3 bg-[#0D0E12]/80 backdrop-blur-md border border-white/10 px-3 py-1.5 sm:px-4 sm:py-2">
            <button
              onClick={() => {
                soundEngine.playShutter();
                onScrollToSection('hero');
              }}
              className="flex items-center gap-2.5 text-left group"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E50914] opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#E50914]" />
              </span>
              <span className="font-display text-lg sm:text-xl tracking-[0.1em] text-[#F4F4F6] group-hover:text-[#E50914] transition-colors">
                {SITE_CONFIG.brand.name}
              </span>
            </button>
            <span className="hidden md:inline-block h-3.5 w-px bg-white/15" />
            <span className="hidden md:inline-block font-mono text-[10px] tracking-[0.2em] text-zinc-400">
              {SITE_CONFIG.brand.location}
            </span>
          </div>

          {/* Center: Live Scroll-Scrubbed Timecode */}
          <div className="hidden lg:flex items-center gap-4 bg-[#0D0E12]/80 backdrop-blur-md border border-white/10 px-4 py-2 font-mono text-[11px] tracking-[0.18em]">
            <span className="text-[#E50914] font-semibold">REC ●</span>
            <span className="text-[#F4F4F6] tabular-nums">
              {formatTimecode(scrollProgress)}
            </span>
            <span className="h-3 w-px bg-white/15" />
            <span className="text-zinc-400">{activeSceneLabel}</span>
            <span className="h-3 w-px bg-white/15" />
            <span className="text-zinc-500">24.00 FPS</span>
          </div>

          {/* Right: Audio SFX + Quick Nav + Contact */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              onClick={handleToggleAudio}
              title={audioOn ? 'Desativar Sound Design' : 'Ativar Sound Design'}
              className="flex items-center gap-1.5 bg-[#0D0E12]/85 backdrop-blur-md border border-white/10 hover:border-white/30 px-2.5 py-2 font-mono text-[10px] tracking-[0.15em] text-zinc-300 transition-colors"
            >
              {audioOn ? (
                <Volume2 className="w-3.5 h-3.5 text-[#E50914]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-zinc-500" />
              )}
              <span className="hidden sm:inline">
                {audioOn ? 'SFX ON' : 'SFX OFF'}
              </span>
            </button>

            <button
              onClick={() => {
                soundEngine.playShutter();
                onScrollToSection('timeline');
              }}
              className="hidden sm:inline-flex items-center bg-[#0D0E12]/85 backdrop-blur-md border border-white/10 hover:border-white/30 px-3 py-2 font-mono text-[10px] tracking-[0.18em] text-zinc-300 hover:text-white transition-colors"
            >
              FILMES
            </button>

            <button
              onClick={() => {
                soundEngine.playShutter();
                onScrollToSection('contato');
              }}
              className="inline-flex items-center gap-1.5 bg-[#E50914] hover:bg-[#FF1E2D] px-3 py-2 font-mono text-[10px] font-bold tracking-[0.18em] text-white transition-all shadow-[0_0_20px_rgba(229,9,20,0.35)]"
            >
              <span>ORÇAR</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Telemetry Strip + Scroll Gauge */}
      <div className="fixed bottom-4 sm:bottom-5 left-0 right-0 z-[60] px-4 sm:px-8 pointer-events-none">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.18em] text-zinc-400">
          <div className="flex items-center gap-2 bg-[#0D0E12]/75 backdrop-blur-md border border-white/10 px-2.5 py-1">
            <span className="text-[#E50914]">TC</span>
            <span className="text-[#F4F4F6] tabular-nums">
              {formatTimecode(scrollProgress)}
            </span>
          </div>

          {/* Interactive Optical Scrub Bar */}
          <div className="flex-1 max-w-md hidden sm:flex items-center gap-3 bg-[#0D0E12]/75 backdrop-blur-md border border-white/10 px-3 py-1.5">
            <span className="text-[9px] text-zinc-500">IN</span>
            <div className="relative flex-1 h-1 bg-white/10 overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-[#E50914] transition-all duration-75"
                style={{ width: `${Math.round(scrollProgress * 100)}%` }}
              />
            </div>
            <span className="text-[9px] text-zinc-300 tabular-nums">
              {Math.round(scrollProgress * 100)}%
            </span>
          </div>

          <div className="flex items-center gap-2 bg-[#0D0E12]/75 backdrop-blur-md border border-white/10 px-2.5 py-1">
            <span className="hidden sm:inline text-zinc-500">SENSOR:</span>
            <span className="text-zinc-200">RED 8K RAW</span>
          </div>
        </div>
      </div>

      {/* Custom Magnetic Desktop Cursor */}
      {isPointerFine && (
        <div
          ref={cursorRef}
          className="fixed top-0 left-0 z-[90] pointer-events-none -translate-x-1/2 -translate-y-1/2 will-change-transform"
        >
          {cursorLabel ? (
            <div className="px-3.5 py-1.5 rounded-full bg-[#E50914] text-white font-mono text-[10px] font-bold tracking-[0.2em] shadow-[0_0_24px_rgba(229,9,20,0.65)] whitespace-nowrap scale-100 transition-transform duration-150">
              {cursorLabel}
            </div>
          ) : (
            <div className="relative w-7 h-7 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E50914]" />
              <span className="absolute inset-0 rounded-full border border-white/40" />
            </div>
          )}
        </div>
      )}
    </>
  );
};
