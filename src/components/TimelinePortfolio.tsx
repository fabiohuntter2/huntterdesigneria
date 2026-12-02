import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, ChevronLeft, ChevronRight, Aperture, Hand } from 'lucide-react';
import { ProjectItem, SITE_CONFIG } from '../data/siteConfig';
import { CinemaCanvas } from './CinemaCanvas';
import { soundEngine } from '../utils/soundEngine';

gsap.registerPlugin(ScrollTrigger);

interface TimelinePortfolioProps {
  scrollVelocity: number;
  onSelectProject: (project: ProjectItem) => void;
  onHoverCursor: (label: string | null) => void;
}

export const TimelinePortfolio: React.FC<TimelinePortfolioProps> = ({
  scrollVelocity,
  onSelectProject,
  onHoverCursor,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const mobileTrackRef = useRef<HTMLDivElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [timelineProgress, setTimelineProgress] = useState(0);
  const [dragTilt, setDragTilt] = useState(0);
  const touchStartX = useRef(0);

  const projects = SITE_CONFIG.projects;

  // Desktop: GSAP ScrollTrigger pinned horizontal timeline scrub
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      const getScrollAmount = () =>
        Math.max(0, track.scrollWidth - window.innerWidth + 160);

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          pin: true,
          scrub: 0.75,
          invalidateOnRefresh: true,
          end: () => `+=${Math.max(900, getScrollAmount() * 1.1)}`,
          onUpdate: (self) => {
            setTimelineProgress(self.progress);
            const idx = Math.min(
              projects.length - 1,
              Math.floor(self.progress * projects.length)
            );
            setActiveIndex(idx);
          },
        },
      });

      return () => {
        tween.kill();
      };
    });

    return () => mm.revert();
  }, [projects.length]);

  // Mobile / Touch horizontal swipe tracking + momentum tilt
  const handleMobileScroll = () => {
    const el = mobileTrackRef.current;
    if (!el) return;
    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    const p = Math.min(1, Math.max(0, el.scrollLeft / maxScroll));
    setTimelineProgress(p);
    const idx = Math.min(
      projects.length - 1,
      Math.round(p * (projects.length - 1))
    );
    if (idx !== activeIndex) {
      soundEngine.playTimelineTick();
      setActiveIndex(idx);
    }
  };

  const scrollMobileTo = (index: number) => {
    const el = mobileTrackRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(projects.length - 1, index));
    const card = el.children[clamped] as HTMLElement | undefined;
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
    setActiveIndex(clamped);
    soundEngine.playShutter();
  };

  // Velocity-based cinema skew (works with desktop scroll AND mobile touch drag)
  const skewAmount = Math.max(
    -5,
    Math.min(5, scrollVelocity * 0.12 + dragTilt * 0.15)
  );

  return (
    <section
      id="timeline"
      ref={sectionRef}
      className="relative w-full bg-[#050506] border-t border-white/10 py-20 lg:py-0 lg:min-h-screen flex flex-col justify-center overflow-hidden"
    >
      {/* Background grid lines */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-10 mb-8 lg:mb-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.25em] text-[#E50914] mb-2">
              <span className="w-2 h-2 bg-[#E50914]" />
              <span>CENA 02 // LINHA DO TEMPO DE PRODUÇÃO</span>
            </div>
            <h2 className="font-display text-4xl sm:text-6xl md:text-7xl tracking-[0.04em] text-[#F4F4F6] leading-none">
              CORTES <span className="text-stroke-titanium">SELECIONADOS</span>
            </h2>
          </div>

          <div className="flex items-center gap-4 font-mono text-[11px] tracking-[0.18em] text-zinc-400">
            <span className="hidden lg:inline-flex items-center gap-2 border border-white/10 bg-[#0D0E12] px-3 py-1.5">
              ROLE O MOUSE PARA AVANÇAR A TIMELINE
            </span>
            <span className="lg:hidden inline-flex items-center gap-2 border border-white/10 bg-[#0D0E12] px-3 py-1.5 text-zinc-300">
              <Hand className="w-3.5 h-3.5 text-[#E50914]" />
              ARRASTE PARA OS LADOS
            </span>
          </div>
        </div>

        {/* DaVinci-style Timecode Ruler + Playhead Needle */}
        <div className="mt-6 relative border border-white/10 bg-[#0D0E12]/90 px-4 py-3">
          <div className="flex items-center justify-between font-mono text-[9px] sm:text-[10px] tracking-[0.2em] text-zinc-500 mb-2">
            <span>V1 // MASTER REEL</span>
            <span className="text-[#F4F4F6]">
              CLIPE ATIVO:{' '}
              <span className="text-[#E50914]">
                {projects[activeIndex]?.clipCode} — {projects[activeIndex]?.title}
              </span>
            </span>
            <span>{projects[activeIndex]?.camera}</span>
          </div>

          {/* Ruler ticks */}
          <div className="relative h-5 flex items-end justify-between border-t border-white/10 pt-1">
            {Array.from({ length: 25 }).map((_, i) => (
              <span
                key={i}
                className={`w-px ${
                  i % 6 === 0 ? 'h-3.5 bg-zinc-400' : 'h-1.5 bg-zinc-700'
                }`}
              />
            ))}

            {/* Moving Crimson Playhead Needle */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-[#E50914] shadow-[0_0_12px_#E50914] transition-[left] duration-75"
              style={{ left: `${timelineProgress * 100}%` }}
            >
              <div className="absolute -top-1.5 -left-[5px] w-3 h-3 bg-[#E50914] rotate-45" />
            </div>
          </div>
        </div>
      </div>

      {/* DESKTOP PINNED HORIZONTAL TRACK */}
      <div className="hidden lg:block relative w-full overflow-visible">
        <div
          ref={trackRef}
          className="flex items-stretch gap-8 pl-10 pr-24 will-change-transform"
        >
          {projects.map((project, index) => (
            <TimelineClipCard
              key={project.id}
              project={project}
              index={index}
              isActive={index === activeIndex}
              skewDeg={skewAmount}
              onSelect={() => {
                soundEngine.playCinemaBoom();
                onSelectProject(project);
              }}
              onHoverCursor={onHoverCursor}
            />
          ))}
        </div>
      </div>

      {/* MOBILE / TABLET TOUCH-DRAG CAROUSEL */}
      <div className="lg:hidden relative">
        <div
          ref={mobileTrackRef}
          onScroll={handleMobileScroll}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? 0;
          }}
          onTouchMove={(e) => {
            const x = e.touches[0]?.clientX ?? 0;
            const delta = x - touchStartX.current;
            setDragTilt(Math.max(-18, Math.min(18, delta * 0.15)));
          }}
          onTouchEnd={() => setDragTilt(0)}
          className="flex gap-5 overflow-x-auto snap-x snap-mandatory px-5 pb-4 no-scrollbar touch-pan-x"
        >
          {projects.map((project, index) => (
            <div
              key={project.id}
              className="snap-center shrink-0 w-[84vw] sm:w-[68vw]"
            >
              <TimelineClipCard
                project={project}
                index={index}
                isActive={index === activeIndex}
                skewDeg={skewAmount}
                onSelect={() => {
                  soundEngine.playCinemaBoom();
                  onSelectProject(project);
                }}
                onHoverCursor={onHoverCursor}
              />
            </div>
          ))}
        </div>

        {/* Mobile Quick Controls */}
        <div className="flex items-center justify-between px-5 mt-4">
          <div className="flex items-center gap-1.5">
            {projects.map((p, i) => (
              <button
                key={p.id}
                onClick={() => scrollMobileTo(i)}
                aria-label={`Ir para ${p.title}`}
                className={`h-1.5 transition-all ${
                  i === activeIndex
                    ? 'w-8 bg-[#E50914]'
                    : 'w-2 bg-zinc-700 hover:bg-zinc-500'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollMobileTo(activeIndex - 1)}
              disabled={activeIndex === 0}
              className="p-2.5 border border-white/15 bg-[#0D0E12] text-white disabled:opacity-30"
              aria-label="Projeto anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollMobileTo(activeIndex + 1)}
              disabled={activeIndex === projects.length - 1}
              className="p-2.5 border border-white/15 bg-[#0D0E12] text-white disabled:opacity-30"
              aria-label="Próximo projeto"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

interface TimelineClipCardProps {
  project: ProjectItem;
  index: number;
  isActive: boolean;
  skewDeg: number;
  onSelect: () => void;
  onHoverCursor: (label: string | null) => void;
}

const TimelineClipCard: React.FC<TimelineClipCardProps> = ({
  project,
  index,
  isActive,
  skewDeg,
  onSelect,
  onHoverCursor,
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <article
      onClick={onSelect}
      onMouseEnter={() => {
        setHovered(true);
        soundEngine.playTimelineTick();
        onHoverCursor('▶ ASSISTIR CENA');
      }}
      onMouseLeave={() => {
        setHovered(false);
        onHoverCursor(null);
      }}
      style={{
        transform: `skewX(${skewDeg * 0.45}deg)`,
        transition: 'transform 180ms ease-out, border-color 250ms ease',
      }}
      className={`group relative lg:w-[540px] xl:w-[600px] shrink-0 bg-[#0D0E12] border ${
        isActive || hovered
          ? 'border-[#E50914]/70 shadow-[0_0_40px_rgba(229,9,20,0.16)]'
          : 'border-white/10'
      } overflow-hidden cursor-pointer select-none`}
    >
      {/* Top Clip Header Bar (DaVinci Timeline Block look) */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#14161D] border-b border-white/10 font-mono text-[10px] tracking-[0.18em]">
        <div className="flex items-center gap-2">
          <span className="px-1.5 py-0.5 bg-[#E50914] text-white font-bold">
            0{index + 1}
          </span>
          <span className="text-zinc-300">{project.clipCode}</span>
        </div>
        <span className="text-zinc-400">{project.category}</span>
        <span className="text-zinc-500">{project.duration}</span>
      </div>

      {/* 2.39:1 Cinemascope Viewport */}
      <div className="relative aspect-[16/9] overflow-hidden bg-black">
        <CinemaCanvas
          preset={project.scenePreset}
          videoUrl={project.previewVideoUrl}
          active={isActive || hovered}
          className="transition-transform duration-700 group-hover:scale-105"
        />

        {/* Subtle letterbox framing overlay */}
        <div className="absolute inset-x-0 top-0 h-1.5 bg-black/75" />
        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-black/75" />

        {/* Play Trigger Overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-colors">
          <div className="w-14 h-14 rounded-full border border-white/40 bg-[#050506]/70 backdrop-blur-md flex items-center justify-center group-hover:scale-110 group-hover:border-[#E50914] group-hover:bg-[#E50914] transition-all duration-300">
            <Play className="w-5 h-5 text-white fill-white ml-0.5" />
          </div>
        </div>

        {/* Camera Telemetry Badge */}
        <div className="absolute bottom-5 left-3 right-3 flex items-center justify-between font-mono text-[9px] tracking-[0.16em] text-zinc-300">
          <span className="bg-black/75 border border-white/10 px-2 py-0.5">
            {project.camera}
          </span>
          <span className="bg-black/75 border border-white/10 px-2 py-0.5">
            {project.fps}
          </span>
        </div>
      </div>

      {/* Info Footer */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-500">
              CLIENTE // {project.client} • {project.year}
            </p>
            <h3 className="font-display text-3xl tracking-[0.05em] text-[#F4F4F6] mt-1 group-hover:text-[#E50914] transition-colors">
              {project.title}
            </h3>
          </div>
          <Aperture className="w-5 h-5 text-zinc-600 group-hover:text-[#E50914] group-hover:rotate-90 transition-all duration-500 shrink-0 mt-1" />
        </div>

        <p className="mt-2.5 text-xs sm:text-sm text-zinc-400 leading-relaxed line-clamp-2">
          {project.synopsis}
        </p>

        <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] text-zinc-400">
          <span>LENTE: {project.lens}</span>
          <span className="text-[#E50914]">LUT: {project.colorProfile}</span>
        </div>
      </div>
    </article>
  );
};
