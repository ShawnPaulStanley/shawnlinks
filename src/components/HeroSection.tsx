import React, { useEffect, useRef } from 'react';
import {
  getVisualForPhase,
  stepDvdBounce,
  type BounceRect,
  type DvdBounceState,
  type HeroVisualPhase,
} from '../lib/impactSequence';

export const HERO_ASSETS = {
  shawnText: '/assets/aistudio/shawn_text_e6d8853d.png',
  shawnNormal: '/assets/aistudio/shawnnoraml_1d837c4f.png',
  oneEye: '/assets/aistudio/oneeyebgremove_ef3828c2.png',
  arrow: '/assets/aistudio/arrow_87682923.png',
} as const;

interface HeroSectionProps {
  phase: HeroVisualPhase;
  onPortraitPointerEnter: () => void;
  onPortraitPointerLeave: () => void;
  onPortraitTap: () => void;
  onScrollIndicatorClick: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  phase,
  onPortraitPointerEnter,
  onPortraitPointerLeave,
  onPortraitTap,
  onScrollIndicatorClick,
}) => {
  const visual = getVisualForPhase(phase);
  const isOneEyeImage = visual.imageSrc === 'one-eye';
  const isDarkImpact = phase === 'impact-1' || phase === 'impact-2';

  const heroRef = useRef<HTMLElement | null>(null);
  const shawnTextRef = useRef<HTMLImageElement | null>(null);
  const portraitRef = useRef<HTMLButtonElement | null>(null);
  const dvdHahaRef = useRef<HTMLButtonElement | null>(null);

  // Smooth DVD-style bouncing HAHA that reflects off hero edges, SHAWN lettering, and Shawn's face
  useEffect(() => {
    const container = heroRef.current;
    const dvdEl = dvdHahaRef.current;
    if (!container || !dvdEl) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const getObstacles = (): BounceRect[] => {
      const containerRect = container.getBoundingClientRect();
      const obstacles: BounceRect[] = [];

      if (shawnTextRef.current) {
        const r = shawnTextRef.current.getBoundingClientRect();
        // Tighten vertically to the visible ink band inside the 1:1 SHAWN PNG
        obstacles.push({
          left: r.left - containerRect.left + r.width * 0.05,
          right: r.right - containerRect.left - r.width * 0.05,
          top: r.top - containerRect.top + r.height * 0.28,
          bottom: r.top - containerRect.top + r.height * 0.61,
        });
      }

      if (portraitRef.current) {
        const r = portraitRef.current.getBoundingClientRect();
        // Tighten slightly to Shawn's actual head/hair outline
        obstacles.push({
          left: r.left - containerRect.left + r.width * 0.1,
          right: r.right - containerRect.left - r.width * 0.1,
          top: r.top - containerRect.top + r.height * 0.06,
          bottom: r.bottom - containerRect.top - r.height * 0.06,
        });
      }

      return obstacles;
    };

    const initSpawn = () => {
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      const iw = dvdEl.offsetWidth || 84;
      const ih = dvdEl.offsetHeight || 84;
      const obstacles = getObstacles();
      const lowestObstacleBottom = obstacles.reduce(
        (max, o) => Math.max(max, o.bottom),
        ch * 0.6
      );
      const x = Math.max(0, (cw - iw) / 2);
      const y = Math.min(Math.max(0, ch - ih - 12), lowestObstacleBottom + 24);
      dvdEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      return { x, y };
    };

    let cachedObstacles = getObstacles();
    let cachedCw = container.clientWidth;
    let cachedCh = container.clientHeight;
    let cachedIw = dvdEl.offsetWidth || 84;
    let cachedIh = dvdEl.offsetHeight || 84;

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            cachedObstacles = getObstacles();
            cachedCw = container.clientWidth;
            cachedCh = container.clientHeight;
            cachedIw = dvdEl.offsetWidth || 84;
            cachedIh = dvdEl.offsetHeight || 84;
          })
        : null;
    resizeObserver?.observe(container);

    const startPos = initSpawn();
    if (prefersReducedMotion) {
      return () => resizeObserver?.disconnect();
    }

    let state: DvdBounceState = {
      x: startPos.x,
      y: startPos.y,
      vx: 122,
      vy: -98,
    };

    let rafId: number | null = null;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      state = stepDvdBounce(state, dt, cachedCw, cachedCh, cachedIw, cachedIh, cachedObstacles);
      dvdEl.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0)`;

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      resizeObserver?.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={heroRef}
      aria-label="Shawn hero"
      data-testid="hero-section"
      data-hero-phase={phase}
      className={`relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-4 py-8 transition-none ${visual.backgroundClass}`}
    >
      {/* Manga radial speedline flash strictly during the 300ms impact frames */}
      {visual.showSpeedlines && (
        <svg
          aria-hidden="true"
          viewBox="0 0 400 700"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        >
          <g
            stroke={phase === 'impact-3' ? '#000000' : '#ffffff'}
            strokeWidth={phase === 'impact-2' ? '3' : '2'}
            opacity="0.85"
          >
            <line x1="200" y1="340" x2="0" y2="0" />
            <line x1="200" y1="340" x2="95" y2="0" />
            <line x1="200" y1="340" x2="200" y2="0" />
            <line x1="200" y1="340" x2="310" y2="0" />
            <line x1="200" y1="340" x2="400" y2="0" />
            <line x1="200" y1="340" x2="400" y2="170" />
            <line x1="200" y1="340" x2="400" y2="340" />
            <line x1="200" y1="340" x2="400" y2="520" />
            <line x1="200" y1="340" x2="400" y2="700" />
            <line x1="200" y1="340" x2="290" y2="700" />
            <line x1="200" y1="340" x2="180" y2="700" />
            <line x1="200" y1="340" x2="70" y2="700" />
            <line x1="200" y1="340" x2="0" y2="700" />
            <line x1="200" y1="340" x2="0" y2="500" />
            <line x1="200" y1="340" x2="0" y2="340" />
            <line x1="200" y1="340" x2="0" y2="170" />
          </g>
        </svg>
      )}

      {/* Center Stage: Hand-drawn SHAWN lettering behind portrait cutout */}
      <div className="pointer-events-none relative z-10 flex w-full flex-1 items-center justify-center">
        {/* Background Layer: Hand-drawn SHAWN lettering */}
        <img
          ref={shawnTextRef}
          src={HERO_ASSETS.shawnText}
          alt=""
          aria-hidden="true"
          decoding="async"
          referrerPolicy="no-referrer"
          style={{ filter: visual.textFilter }}
          className={`pointer-events-none absolute top-1/2 left-1/2 w-[96%] max-w-[400px] -translate-x-1/2 -translate-y-[84%] select-none object-contain md:w-[72%] md:max-w-[660px] md:-translate-y-[80%] ${
            isDarkImpact ? 'mix-blend-screen' : 'mix-blend-multiply'
          }`}
        />

        {/* Foreground Layer: Interactive Portrait Cutout */}
        <button
          ref={portraitRef}
          type="button"
          onClick={onPortraitTap}
          onMouseEnter={onPortraitPointerEnter}
          onMouseLeave={onPortraitPointerLeave}
          data-testid="hero-portrait-trigger"
          aria-label={
            phase === 'one-eye'
              ? 'Shawn one-eye portrait active. Tap or scroll to top to reset.'
              : 'Shawn portrait. Tap, hover, or scroll down to reveal.'
          }
          style={{
            filter: visual.filter,
            transform: visual.transform,
          }}
          className="pointer-events-auto group relative z-10 mt-20 flex min-h-[260px] w-[76%] max-w-[300px] cursor-pointer items-center justify-center rounded-xl p-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-black focus-visible:ring-offset-4 md:mt-28 md:w-[340px] md:max-w-[360px]"
        >
          {/* Pre-mounted normal portrait for instant 0ms frame switch */}
          <img
            src={HERO_ASSETS.shawnNormal}
            alt="Shawn portrait"
            decoding="async"
            referrerPolicy="no-referrer"
            className={`h-auto w-full select-none object-contain ${
              isOneEyeImage ? 'hidden' : 'block'
            }`}
          />
          {/* Pre-mounted one-eye halftone portrait for zero-flicker impact frame */}
          <img
            src={HERO_ASSETS.oneEye}
            alt="Shawn halftone one-eye portrait"
            decoding="async"
            referrerPolicy="no-referrer"
            className={`h-auto w-full select-none object-contain ${
              isOneEyeImage ? 'block' : 'hidden'
            } ${phase === 'impact-2' ? 'mix-blend-normal' : ''}`}
          />
        </button>
      </div>

      {/* DVD-bouncing HAHA + downward arrow graphic (reflects off edges, SHAWN text, and portrait) */}
      <button
        ref={dvdHahaRef}
        type="button"
        onClick={onScrollIndicatorClick}
        data-testid="hero-haha-trigger"
        aria-label="Scroll down to podcasts and links"
        className={`absolute top-0 left-0 z-20 flex h-20 w-20 cursor-pointer items-center justify-center will-change-transform focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-offset-2 md:h-24 md:w-24 ${
          isDarkImpact ? 'focus-visible:ring-white' : 'focus-visible:ring-black'
        }`}
      >
        <img
          src={HERO_ASSETS.arrow}
          alt="HAHA scroll down arrow"
          decoding="async"
          referrerPolicy="no-referrer"
          style={{ filter: visual.textFilter }}
          className={`h-full w-full select-none object-contain ${
            isDarkImpact ? 'mix-blend-screen' : 'mix-blend-multiply'
          }`}
        />
      </button>
    </section>
  );
};
