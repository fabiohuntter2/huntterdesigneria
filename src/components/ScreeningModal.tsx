import React, { useEffect, useState } from 'react';
import { X, Play, Pause, Film, ExternalLink } from 'lucide-react';
import { DemoScenePreset, ProjectItem, SITE_CONFIG } from '../data/siteConfig';
import { CinemaCanvas } from './CinemaCanvas';
import { soundEngine } from '../utils/soundEngine';

interface ScreeningModalProps {
  isOpen: boolean;
  project: ProjectItem | null;
  onClose: () => void;
}

const DEMO_REEL_CUTS: { preset: DemoScenePreset; label: string; lens: string }[] = [
  { preset: 'hero', label: 'ACT I // DIREÇÃO ANAMÓRFICA', lens: '35MM T1.4' },
  { preset: 'automotive', label: 'ACT II // ALTA VELOCIDADE', lens: 'COOKE ANAMORPHIC' },
  { preset: 'music', label: 'ACT III // LUZ VOLUMÉTRICA', lens: 'ATLAS ORION 50MM' },
  { preset: 'scifi', label: 'ACT IV // COMPOSIÇÃO & VFX', lens: 'PANAVISION C-SERIES' },
];

export const ScreeningModal: React.FC<ScreeningModalProps> = ({
  isOpen,
  project,
  onClose,
}) => {
  const [playing, setPlaying] = useState(true);
  const [cutIndex, setCutIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !playing || project) return;
    const id = window.setInterval(() => {
      setCutIndex((prev) => (prev + 1) % DEMO_REEL_CUTS.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [isOpen, playing, project]);

  if (!isOpen) return null;

  const videoUrl = project
    ? project.fullVideoUrl || project.previewVideoUrl
    : SITE_CONFIG.media.showreelFullVideoUrl;

  const title = project ? project.title : SITE_CONFIG.media.showreelTitle;
  const activePreset = project
    ? project.scenePreset
    : DEMO_REEL_CUTS[cutIndex].preset;

  const whatsappText = encodeURIComponent(
    `Olá Fabio Huntter! Acabei de ver "${title}" no seu site e quero orçar uma produção nesse nível.`
  );

  return (
    <div
      className="fixed inset-0 z-[120] bg-[#050506]/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Top Screening Header */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-[#E50914] animate-pulse" />
          <div>
            <p className="font-mono text-[10px] tracking-[0.22em] text-zinc-400">
              SALA DE PROJEÇÃO // {SITE_CONFIG.brand.name}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl tracking-[0.06em] text-[#F4F4F6]">
              {title}
            </h3>
          </div>
        </div>

        <button
          onClick={() => {
            soundEngine.playShutter();
            onClose();
          }}
          className="flex items-center gap-2 border border-white/20 hover:border-[#E50914] bg-[#0D0E12] px-4 py-2 font-mono text-xs tracking-[0.18em] text-white transition-colors"
        >
          <span>FECHAR</span>
          <X className="w-4 h-4 text-[#E50914]" />
        </button>
      </div>

      {/* 16:9 / Cinema Screening Frame */}
      <div className="max-w-5xl w-full mx-auto my-auto py-4">
        <div className="relative aspect-video w-full bg-black border border-white/15 overflow-hidden shadow-[0_0_80px_rgba(229,9,20,0.18)]">
          {videoUrl ? (
            videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be') || videoUrl.includes('vimeo.com') ? (
              <iframe
                src={videoUrl}
                title={title}
                allow="autoplay; fullscreen; picture-in-picture"
                className="w-full h-full border-0"
              />
            ) : (
              <video
                src={videoUrl}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-contain bg-black"
              />
            )
          ) : (
            <>
              <CinemaCanvas preset={activePreset} active={playing} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/50 pointer-events-none" />

              {/* Demo Cut Telemetry */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-zinc-300">
                <span className="bg-black/70 border border-white/15 px-2.5 py-1 flex items-center gap-2">
                  <Film className="w-3.5 h-3.5 text-[#E50914]" />
                  {project
                    ? `${project.camera} • ${project.lens}`
                    : DEMO_REEL_CUTS[cutIndex].label}
                </span>
                <span className="bg-[#E50914]/90 text-white px-2.5 py-1 font-bold">
                  MODO DEMO INTERATIVO
                </span>
              </div>

              {/* Center Play/Pause Toggle */}
              <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      soundEngine.playShutter();
                      setPlaying((p) => !p);
                    }}
                    className="flex items-center gap-2 bg-[#0D0E12]/90 border border-white/25 hover:border-[#E50914] px-3.5 py-2 font-mono text-[11px] tracking-[0.18em] text-white"
                  >
                    {playing ? (
                      <>
                        <Pause className="w-3.5 h-3.5 text-[#E50914]" /> PAUSAR
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 text-[#E50914]" /> PLAY
                      </>
                    )}
                  </button>

                  {!project && (
                    <div className="flex items-center gap-1.5">
                      {DEMO_REEL_CUTS.map((cut, i) => (
                        <button
                          key={cut.label}
                          onClick={() => setCutIndex(i)}
                          className={`px-2 py-1 font-mono text-[10px] border ${
                            i === cutIndex
                              ? 'border-[#E50914] bg-[#E50914]/20 text-white'
                              : 'border-white/10 bg-black/50 text-zinc-400'
                          }`}
                        >
                          0{i + 1}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <p className="font-mono text-[10px] tracking-[0.14em] text-zinc-400">
                  * Para exibir seu vídeo real aqui, cole o link MP4/YouTube/Vimeo em{' '}
                  <span className="text-zinc-200">src/data/siteConfig.ts</span>
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Footer Info & Direct WhatsApp CTA */}
      <div className="max-w-6xl w-full mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-white/10 pt-4">
        <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl">
          {project
            ? project.synopsis
            : 'Showreel demonstrando estética ARRI/RED Brutal, flares anamórficos e ritmo de montagem cinematográfica.'}
        </p>

        <a
          href={`https://wa.me/${SITE_CONFIG.contact.whatsappRaw}?text=${whatsappText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#FF1E2D] px-5 py-3 font-mono text-xs font-bold tracking-[0.18em] text-white shrink-0"
        >
          <span>ORÇAR PRODUÇÃO SIMILAR</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
