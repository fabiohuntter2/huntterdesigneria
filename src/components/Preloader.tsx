import React, { useEffect, useState } from 'react';
import { SITE_CONFIG } from '../data/siteConfig';

interface PreloaderProps {
  onComplete: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 1250;
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const p = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(p);
      if (p < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setClosing(true);
        window.setTimeout(onComplete, 480);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onComplete]);

  const frame = String(Math.floor((progress / 100) * 24)).padStart(2, '0');

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#050506] flex flex-col items-center justify-center transition-all duration-500 ${
        closing ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      aria-label="Carregando produção"
    >
      {/* Optical viewfinder brackets */}
      <div className="relative w-[min(86vw,540px)] px-8 py-10 border border-white/10 bg-[#0D0E12]/70 backdrop-blur-md">
        <span className="absolute -top-px -left-px w-4 h-4 border-t-2 border-l-2 border-[#E50914]" />
        <span className="absolute -top-px -right-px w-4 h-4 border-t-2 border-r-2 border-[#E50914]" />
        <span className="absolute -bottom-px -left-px w-4 h-4 border-b-2 border-l-2 border-[#E50914]" />
        <span className="absolute -bottom-px -right-px w-4 h-4 border-b-2 border-r-2 border-[#E50914]" />

        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.22em] text-zinc-400 mb-6">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#E50914] animate-pulse" />
            CALIBRANDO ÓPTICA
          </span>
          <span>00:00:01:{frame}</span>
        </div>

        <div className="overflow-hidden">
          <div
            className="font-display text-5xl sm:text-6xl tracking-[0.08em] text-[#F4F4F6] text-center transition-all duration-300"
            style={{
              filter: `blur(${Math.max(0, (100 - progress) * 0.06)}px)`,
            }}
          >
            {SITE_CONFIG.brand.name}
          </div>
        </div>

        <p className="font-mono text-[11px] tracking-[0.28em] text-zinc-400 text-center mt-2">
          {SITE_CONFIG.brand.location} // {SITE_CONFIG.cameraTelemetry.aspect}
        </p>

        {/* Progress Bar */}
        <div className="mt-8">
          <div className="h-[2px] w-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[#E50914] shadow-[0_0_14px_#E50914] transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between font-mono text-[10px] text-zinc-500 mt-2">
            <span>REDCODE RAW // 8K</span>
            <span className="text-[#F4F4F6] font-bold">{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
