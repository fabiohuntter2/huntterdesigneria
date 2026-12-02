import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ProjectItem } from './data/siteConfig';
import { Preloader } from './components/Preloader';
import { CameraHUD } from './components/CameraHUD';
import { HeroSection } from './components/HeroSection';
import { TimelinePortfolio } from './components/TimelinePortfolio';
import { ColorGradeComparator } from './components/ColorGradeComparator';
import { ArsenalCreditsSection } from './components/ArsenalCreditsSection';
import { ScreeningModal } from './components/ScreeningModal';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollVelocity, setScrollVelocity] = useState(0);
  const [activeSceneLabel, setActiveSceneLabel] = useState('CENA 01 // TRAILER');
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (e: { progress: number; velocity: number }) => {
      ScrollTrigger.update();
      setCursorLabel(null);
      const p = Math.max(0, Math.min(1, e.progress || 0));
      setScrollProgress(p);
      setScrollVelocity(e.velocity || 0);

      if (p < 0.22) {
        setActiveSceneLabel('CENA 01 // TRAILER');
      } else if (p < 0.55) {
        setActiveSceneLabel('CENA 02 // TIMELINE');
      } else if (p < 0.78) {
        setActiveSceneLabel('CENA 03 // COLOR DI');
      } else if (p < 0.92) {
        setActiveSceneLabel('CENA 04 // ARSENAL');
      } else {
        setActiveSceneLabel('CENA 05 // CRÉDITOS');
      }
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.3 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openShowreel = () => {
    setSelectedProject(null);
    setModalOpen(true);
  };

  const openProjectModal = (project: ProjectItem) => {
    setSelectedProject(project);
    setModalOpen(true);
  };

  return (
    <div className="relative min-h-screen bg-[#050506] text-[#F4F4F6]">
      {!preloaderDone && (
        <Preloader onComplete={() => setPreloaderDone(true)} />
      )}

      <CameraHUD
        scrollProgress={scrollProgress}
        scrollVelocity={scrollVelocity}
        activeSceneLabel={activeSceneLabel}
        cursorLabel={cursorLabel}
        onScrollToSection={scrollToSection}
      />

      <main>
        <HeroSection
          scrollVelocity={scrollVelocity}
          onOpenShowreel={openShowreel}
          onExploreTimeline={() => scrollToSection('timeline')}
          onHoverCursor={setCursorLabel}
        />

        <TimelinePortfolio
          scrollVelocity={scrollVelocity}
          onSelectProject={openProjectModal}
          onHoverCursor={setCursorLabel}
        />

        <ColorGradeComparator onHoverCursor={setCursorLabel} />

        <ArsenalCreditsSection
          scrollVelocity={scrollVelocity}
          onHoverCursor={setCursorLabel}
        />
      </main>

      <ScreeningModal
        isOpen={modalOpen}
        project={selectedProject}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}

export default App;
