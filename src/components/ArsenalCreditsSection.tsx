import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  Copy,
  Check,
  Clapperboard,
  MessageCircle,
  Instagram,
  Mail,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { soundEngine } from '../utils/soundEngine';

gsap.registerPlugin(ScrollTrigger);

interface ArsenalCreditsSectionProps {
  scrollVelocity: number;
  onHoverCursor: (label: string | null) => void;
}

export const ArsenalCreditsSection: React.FC<ArsenalCreditsSectionProps> = ({
  scrollVelocity,
  onHoverCursor,
}) => {
  const arsenalRef = useRef<HTMLElement | null>(null);
  const cardsRef = useRef<HTMLDivElement | null>(null);
  const marqueeRef = useRef<HTMLDivElement | null>(null);

  const [selectedBriefing, setSelectedBriefing] = useState(
    SITE_CONFIG.briefingTypes[0]
  );
  const [copied, setCopied] = useState(false);

  // Scroll-triggered staggered card entrance
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!cardsRef.current) return;
      const cards = cardsRef.current.querySelectorAll('.arsenal-card');
      gsap.fromTo(
        cards,
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.14,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: arsenalRef.current,
            start: 'top 75%',
          },
        }
      );
    }, arsenalRef);

    return () => ctx.revert();
  }, []);

  // Marquee shifts dynamically with scroll velocity (mouse or touch swipe)
  const marqueeShift = Math.max(-80, Math.min(80, scrollVelocity * 1.4));

  const whatsappUrl = `https://wa.me/${SITE_CONFIG.contact.whatsappRaw}?text=${encodeURIComponent(
    `Olá Fabio Huntter! Vim pelo seu site e gostaria de fazer um orçamento para: ${selectedBriefing}.`
  )}`;

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.contact.whatsappDisplay);
      soundEngine.playShutter();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <>
      {/* SCENE 04: ARSENAL & PROCESSO */}
      <section
        id="arsenal"
        ref={arsenalRef}
        className="relative py-24 sm:py-32 px-5 sm:px-10 bg-[#07080B] border-t border-white/10 overflow-hidden"
      >
        <div className="max-w-[1440px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center mb-14">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.25em] text-[#E50914] mb-2">
                <Clapperboard className="w-3.5 h-3.5" />
                <span>CENA 04 // DIRETOR, SET & PÓS-PRODUÇÃO</span>
              </div>
              <h2 className="font-display text-4xl sm:text-6xl md:text-7xl tracking-[0.04em] text-[#F4F4F6] leading-none">
                DO ROTEIRO À <span className="text-stroke-red">TELA GRANDE</span>
              </h2>
              <p className="mt-5 text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed">
                {SITE_CONFIG.brand.bio}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={SITE_CONFIG.contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => onHoverCursor('INSTAGRAM')}
                  onMouseLeave={() => onHoverCursor(null)}
                  className="inline-flex items-center gap-2 border border-white/20 hover:border-[#E50914] bg-[#0D0E12] px-4 py-2.5 font-mono text-[11px] tracking-[0.16em] text-zinc-200 hover:text-white transition-colors"
                >
                  <Instagram className="w-4 h-4 text-[#E50914]" />
                  <span>{SITE_CONFIG.contact.instagramHandle}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
                </a>
                <span className="font-mono text-[10px] tracking-[0.2em] text-zinc-500 border border-white/10 px-3 py-2.5 bg-[#050506]">
                  {SITE_CONFIG.brand.location}
                </span>
              </div>
            </div>

            {/* Director Profile Card */}
            <div className="lg:col-span-5">
              <div className="relative max-w-md mx-auto lg:ml-auto border border-white/15 bg-[#0D0E12] p-2.5 shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
                <span className="absolute -top-px -left-px w-4 h-4 border-t-2 border-l-2 border-[#E50914]" />
                <span className="absolute -top-px -right-px w-4 h-4 border-t-2 border-r-2 border-[#E50914]" />
                <span className="absolute -bottom-px -left-px w-4 h-4 border-b-2 border-l-2 border-[#E50914]" />
                <span className="absolute -bottom-px -right-px w-4 h-4 border-b-2 border-r-2 border-[#E50914]" />

                <div className="relative aspect-[4/4.3] overflow-hidden bg-black">
                  <img
                    src={SITE_CONFIG.brand.profileImageUrl}
                    alt={SITE_CONFIG.brand.name}
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#050506] to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between font-mono text-[10px] tracking-[0.18em]">
                    <span className="bg-black/80 border border-white/15 px-2.5 py-1 text-white">
                      {SITE_CONFIG.brand.name}
                    </span>
                    <span className="bg-[#E50914] px-2.5 py-1 text-white font-bold">
                      DIRETOR
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            ref={cardsRef}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {SITE_CONFIG.services.map((service) => (
              <div
                key={service.code}
                onMouseEnter={() => {
                  soundEngine.playTimelineTick();
                  onHoverCursor('DETALHES');
                }}
                onMouseLeave={() => onHoverCursor(null)}
                className="arsenal-card group relative bg-[#0D0E12] border border-white/10 hover:border-[#E50914]/70 p-7 sm:p-8 transition-all duration-300 hover:-translate-y-1.5"
              >
                <span className="absolute top-0 right-0 w-10 h-10 border-t border-r border-transparent group-hover:border-[#E50914] transition-colors" />
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#E50914] mb-4">
                  {service.code}
                </p>
                <h3 className="font-display text-3xl tracking-[0.05em] text-[#F4F4F6] mb-3">
                  {service.title}
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed mb-6">
                  {service.description}
                </p>
                <ul className="space-y-2 border-t border-white/10 pt-4 font-mono text-[11px] tracking-[0.14em] text-zinc-300">
                  {service.specs.map((spec) => (
                    <li key={spec} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-[#E50914]" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll-Reactive Cinema Tech Marquee */}
        <div className="mt-20 border-y border-white/10 py-5 overflow-hidden bg-[#050506]">
          <div
            ref={marqueeRef}
            style={{
              transform: `translate3d(${marqueeShift}px, 0, 0)`,
              transition: 'transform 160ms ease-out',
            }}
            className="flex items-center gap-10 whitespace-nowrap font-display text-3xl sm:text-5xl tracking-[0.1em] text-zinc-700 select-none justify-center"
          >
            <span>RED V-RAPTOR 8K</span>
            <span className="text-[#E50914]">•</span>
            <span>ARRI ALEXA MINI LF</span>
            <span className="text-[#E50914]">•</span>
            <span>ANAMORPHIC 2.39:1</span>
            <span className="text-[#E50914]">•</span>
            <span>DAVINCI RESOLVE STUDIO</span>
            <span className="text-[#E50914]">•</span>
            <span>FPV CINEMA</span>
          </div>
        </div>
      </section>

      {/* SCENE 05: CRÉDITOS FINAIS & CHAMADA WHATSAPP */}
      <footer
        id="contato"
        className="relative py-24 sm:py-32 px-5 sm:px-10 bg-[#050506] border-t border-white/10 overflow-hidden"
      >
        {/* Subtle Crimson Glow Backdrop */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_100%,rgba(229,9,20,0.16),transparent_60%)] pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-3 mb-5 bg-[#0D0E12] border border-white/15 px-3 py-1.5">
            <img
              src={SITE_CONFIG.brand.profileImageUrl}
              alt={SITE_CONFIG.brand.name}
              className="w-9 h-9 rounded-full object-cover object-[72%_16%] border border-[#E50914]"
            />
            <span className="font-mono text-[11px] tracking-[0.25em] text-[#E50914]">
              CENA FINAL // INICIAR PRODUÇÃO
            </span>
          </div>
          <h2 className="font-display text-5xl sm:text-7xl md:text-8xl tracking-[0.04em] text-[#F4F4F6] leading-[0.9]">
            PRONTO PARA RODAR O SEU{' '}
            <span className="text-[#E50914]">PRÓXIMO FILME?</span>
          </h2>
          <p className="mt-4 font-mono text-xs tracking-[0.2em] text-zinc-400">
            {SITE_CONFIG.brand.location} • {SITE_CONFIG.brand.availability}
          </p>

          {/* Interactive Scene Briefing Selector */}
          <div className="mt-10 bg-[#0D0E12]/90 border border-white/10 p-6 sm:p-8 text-left">
            <p className="font-mono text-[10px] tracking-[0.22em] text-zinc-400 mb-4">
              01. SELECIONE O FORMATO DA SUA PRODUÇÃO PARA ORÇAMENTO DIRETO:
            </p>
            <div className="flex flex-wrap gap-2.5 mb-7">
              {SITE_CONFIG.briefingTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => {
                    soundEngine.playShutter();
                    setSelectedBriefing(type);
                  }}
                  className={`px-4 py-2.5 font-mono text-xs tracking-[0.14em] border transition-all ${
                    selectedBriefing === type
                      ? 'border-[#E50914] bg-[#E50914] text-white font-bold shadow-[0_0_24px_rgba(229,9,20,0.4)]'
                      : 'border-white/15 bg-[#050506] text-zinc-300 hover:border-white/40'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-t border-white/10 pt-6">
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-500">
                  ATENDIMENTO DIRETO COM {SITE_CONFIG.brand.name}
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-1">
                  <span className="font-display text-3xl tracking-[0.06em] text-white whitespace-nowrap">
                    {SITE_CONFIG.contact.whatsappDisplay}
                  </span>
                  <button
                    onClick={handleCopyPhone}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-white/15 bg-black/50 hover:border-white/40 font-mono text-[10px] text-zinc-300"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" /> COPIADO
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> COPIAR
                      </>
                    )}
                  </button>
                </div>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => onHoverCursor('WHATSAPP')}
                onMouseLeave={() => onHoverCursor(null)}
                onClick={() => soundEngine.playCinemaBoom()}
                className="inline-flex items-center justify-center gap-3 bg-[#E50914] hover:bg-[#FF1E2D] px-8 py-4 font-mono text-xs font-bold tracking-[0.2em] text-white transition-all shadow-[0_0_32px_rgba(229,9,20,0.45)] hover:scale-[1.02]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>CHAMAR NO WHATSAPP</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Hollywood End Credits Footer */}
          <div className="mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[10px] tracking-[0.22em] text-zinc-500">
            <span>
              © {new Date().getFullYear()} {SITE_CONFIG.brand.name} // TODOS OS
              DIREITOS RESERVADOS
            </span>
            <div className="flex items-center gap-5 text-zinc-400">
              <a
                href={SITE_CONFIG.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#E50914] transition-colors"
              >
                <Instagram className="w-3.5 h-3.5" />
                {SITE_CONFIG.contact.instagramHandle}
              </a>
              <a
                href={`mailto:${SITE_CONFIG.contact.email}`}
                className="inline-flex items-center gap-1.5 hover:text-[#E50914] transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                EMAIL
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
