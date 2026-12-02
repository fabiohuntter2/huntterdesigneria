import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, ChevronDown, Film, Sparkles } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { CinemaCanvas } from './CinemaCanvas';
import { soundEngine } from '../utils/soundEngine';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  scrollVelocity: number;
  onOpenShowreel: () => void;
  onExploreTimeline: () => void;
  onHoverCursor: (label: string | null) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  scrollVelocity,
  onOpenShowreel,
  onExploreTimeline,
  onHoverCursor,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const flareRef = useRef<HTMLDivElement | null>(null);
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!sectionRef.current || !frameRef.current || !contentRef.current) return;

      // Scroll-driven cinema dolly zoom out & rack focus
      gsap.to(frameRef.current, {
        scale: 0.88,
        borderRadius: '14px',
        filter: 'brightness(0.55)',
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      gsap.to(contentRef.current, {
        y: -90,
        opacity: 0.15,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Mouse move & mobile touch-drag reactive anamorphic flare + subtle 3D parallax
  const handlePointer = (clientX: number, clientY: number) => {
    const nx = (clientX / window.innerWidth - 0.5) * 2;
    const ny = (clientY / window.innerHeight - 0.5) * 2;
    setPointerOffset({ x: nx, y: ny });
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      onMouseMove={(e) => handlePointer(e.clientX, e.clientY)}
      onTouchMove={(e) => {
        if (e.touches[0]) {
          handlePointer(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      className="relative min-h-[100svh] w-full flex items-center justify-center overflow-hidden bg-[#050506] pt-16 pb-16"
    >
      {/* Cinema Frame (scales smoothly with mouse scroll & mobile swipe) */}
      <div
        ref={frameRef}
        className="absolute inset-0 overflow-hidden border border-white/10 will-change-transform"
      >
        <CinemaCanvas
          preset="hero"
          videoUrl={SITE_CONFIG.media.heroBackgroundVideoUrl}
          scrollIntensity={scrollVelocity}
          className="scale-105"
        />

        {/* Reactive Anamorphic Flare */}
        <div
          ref={flareRef}
          className="absolute left-0 right-0 h-[3px] anamorphic-streak pointer-events-none transition-transform duration-200 ease-out"
          style={{
            top: `calc(46% + ${pointerOffset.y * 28}px)`,
            transform: `translateX(${pointerOffset.x * 32}px) scaleY(${
              1 + Math.min(2, Math.abs(scrollVelocity) * 0.08)
            })`,
          }}
        />

        {/* Viewfinder Crosshairs */}
        <div className="absolute inset-8 sm:inset-14 pointer-events-none">
          <span className="absolute top-0 left-0 w-5 h-5 border-t border-l border-white/25" />
          <span className="absolute top-0 right-0 w-5 h-5 border-t border-r border-white/25" />
          <span className="absolute bottom-0 left-0 w-5 h-5 border-b border-l border-white/25" />
          <span className="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-white/25" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white/15 font-mono text-xs select-none">
            +
          </div>
        </div>

        {/* Contrast gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050506] via-[#050506]/25 to-[#050506]/65" />
      </div>

      {/* Foreground Hero Content */}
      <div
        ref={contentRef}
        className="relative z-20 max-w-6xl mx-auto px-5 sm:px-10 text-center flex flex-col items-center"
        style={{
          transform: `translate3d(${pointerOffset.x * -10}px, ${
            pointerOffset.y * -8
          }px, 0)`,
          transition: 'transform 220ms ease-out',
        }}
      >
        {/* Camera Metadata Tag */}
        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 mb-6 bg-[#0D0E12]/80 border border-white/15 backdrop-blur-md font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-zinc-300">
          <Film className="w-3.5 h-3.5 text-[#E50914]" />
          <span>{SITE_CONFIG.brand.role}</span>
        </div>

        {/* Poster Typography */}
        <h1 className="font-display leading-[0.9] tracking-[0.04em] select-none">
          <span className="block text-[11vw] sm:text-[78px] md:text-[104px] lg:text-[118px] text-[#F4F4F6]">
            {SITE_CONFIG.brand.heroHeadlineTop}
          </span>
          <span className="block text-[12.5vw] sm:text-[90px] md:text-[120px] lg:text-[138px] text-transparent bg-clip-text bg-gradient-to-b from-[#FFFFFF] via-[#D4D6DC] to-[#E50914] drop-shadow-[0_0_35px_rgba(229,9,20,0.35)]">
            {SITE_CONFIG.brand.heroHeadlineHighlight}
          </span>
        </h1>

        <p className="mt-5 max-w-2xl text-sm sm:text-base md:text-lg text-zinc-300 font-light leading-relaxed px-2">
          {SITE_CONFIG.brand.heroSubheadline}
        </p>

        {/* Action Buttons */}
        <div className="mt-9 flex flex-col sm:flex-row items-center gap-4">
          <button
            onClick={() => {
              soundEngine.playCinemaBoom();
              onOpenShowreel();
            }}
            onMouseEnter={() => onHoverCursor('▶ PLAY SHOWREEL')}
            onMouseLeave={() => onHoverCursor(null)}
            className="group relative inline-flex items-center gap-3 px-8 py-4 bg-[#E50914] hover:bg-[#FF1E2D] text-white font-mono text-xs font-bold tracking-[0.22em] uppercase transition-all duration-200 shadow-[0_0_35px_rgba(229,9,20,0.45)] hover:scale-[1.03] active:scale-[0.98]"
          >
            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-black/30 border border-white/30 group-hover:scale-110 transition-transform">
              <Play className="w-3.5 h-3.5 fill-white text-white ml-0.5" />
            </span>
            <span>ASSISTIR SHOWREEL</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playShutter();
              onExploreTimeline();
            }}
            onMouseEnter={() => onHoverCursor('TIMELINE')}
            onMouseLeave={() => onHoverCursor(null)}
            className="inline-flex items-center gap-2.5 px-7 py-4 bg-[#0D0E12]/80 hover:bg-[#16181F] border border-white/20 hover:border-white/40 text-[#F4F4F6] font-mono text-xs tracking-[0.2em] uppercase backdrop-blur-md transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E50914]" />
            <span>EXPLORAR CENAS</span>
          </button>
        </div>

        {/* Scroll / Swipe Prompt */}
        <button
          onClick={onExploreTimeline}
          className="mt-12 inline-flex flex-col items-center gap-1.5 font-mono text-[10px] tracking-[0.25em] text-zinc-400 hover:text-white transition-colors"
        >
          <span className="hidden sm:inline">ROLE O SCROLL PARA DIRIGIR A CENA</span>
          <span className="sm:hidden">ARRASTE PARA EXPLORAR AS CENAS</span>
          <ChevronDown className="w-4 h-4 text-[#E50914] animate-bounce" />
        </button>
      </div>
    </section>
  );
};
