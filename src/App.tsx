import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChessboardBackdrop } from './components/ChessboardHahaBackdrop';
import { HeroSection } from './components/HeroSection';
import { PodcastGrid, type PodcastItem } from './components/PodcastGrid';
import { SocialLinksList, type SocialLinkItem } from './components/SocialLinksList';
import {
  computeChessboardParallaxY,
  evaluateScrollTrigger,
  getImpactPhaseAtElapsed,
  IMPACT_TOTAL_DURATION_MS,
  type HeroVisualPhase,
} from './lib/impactSequence';

/**
 * Easy URL Configuration — paste your exact handles & links here
 * without touching any layout code below.
 */
export const LINKS_CONFIG = {
  podcasts: {
    lifeAhPathukalam:
      'https://open.spotify.com/show/7j4AACWVBc5Cst7GE3aKfr?si=770ee359692d4872',
    station0319:
      'https://open.spotify.com/show/0347qlIAv8iTZmJvXYB3M6?si=a71200c9ec594c00',
  },
  socials: {
    googoogaagaaYoutube: 'https://www.youtube.com/@googoogaagaahahaha',
    instagram: 'https://www.instagram.com/shawnpaulstanley',
    linkedin: 'https://www.linkedin.com/in/shawn-paul-stanley/',
    // Paste your exact Life Ah YouTube URL below if different
    lifeAhYoutube: 'https://www.youtube.com/@lifeahpathukalam',
    contactEmail: 'mailto:shawnpaulstanley@gmail.com',
  },
} as const;

const PODCAST_CARDS: PodcastItem[] = [
  {
    id: 'lifeAh',
    title: 'Life Ah? Pathukalam',
    artworkSrc: '/assets/aistudio/LifeAH_73f268d0.png',
    artworkAlt: 'Life Ah? Pathukalam podcast cover art',
    url: LINKS_CONFIG.podcasts.lifeAhPathukalam,
  },
  {
    id: 'station0319',
    title: 'Station0319',
    artworkSrc: '/assets/aistudio/0319_e4dbb139.png',
    artworkAlt: 'Station0319 podcast cover art',
    url: LINKS_CONFIG.podcasts.station0319,
  },
];

const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'googoogaagaa-youtube',
    label: 'googoogaagaa YouTube',
    url: LINKS_CONFIG.socials.googoogaagaaYoutube,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    url: LINKS_CONFIG.socials.instagram,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    url: LINKS_CONFIG.socials.linkedin,
  },
  {
    id: 'life-ah-youtube',
    label: 'Life Ah YouTube',
    url: LINKS_CONFIG.socials.lifeAhYoutube,
  },
  {
    id: 'contact',
    label: 'Contact / Email',
    url: LINKS_CONFIG.socials.contactEmail,
  },
];

export default function App() {
  const [heroPhase, setHeroPhase] = useState<HeroVisualPhase>('normal');

  const isHoveringRef = useRef<boolean>(false);
  const isTapLockedRef = useRef<boolean>(false);
  const isActiveRef = useRef<boolean>(false);
  const impactRafRef = useRef<number | null>(null);
  const impactStartRef = useRef<number>(0);
  const hubRef = useRef<HTMLDivElement | null>(null);
  const chessboardBackdropRef = useRef<HTMLDivElement | null>(null);

  const cancelImpactAnimation = useCallback(() => {
    if (impactRafRef.current !== null) {
      cancelAnimationFrame(impactRafRef.current);
      impactRafRef.current = null;
    }
  }, []);

  const triggerImpactSequence = useCallback(() => {
    if (isActiveRef.current) return;
    isActiveRef.current = true;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setHeroPhase('one-eye');
      return;
    }

    cancelImpactAnimation();
    impactStartRef.current = performance.now();
    setHeroPhase('impact-1');

    const step = (now: number) => {
      if (!isActiveRef.current) return;
      const elapsed = now - impactStartRef.current;
      const nextPhase = getImpactPhaseAtElapsed(elapsed);
      setHeroPhase((prev) => (prev === nextPhase ? prev : nextPhase));

      if (elapsed < IMPACT_TOTAL_DURATION_MS) {
        impactRafRef.current = requestAnimationFrame(step);
      } else {
        impactRafRef.current = null;
      }
    };

    impactRafRef.current = requestAnimationFrame(step);
  }, [cancelImpactAnimation]);

  const resetToNormal = useCallback(() => {
    cancelImpactAnimation();
    isActiveRef.current = false;
    isTapLockedRef.current = false;
    setHeroPhase('normal');
  }, [cancelImpactAnimation]);

  // Zero-re-render scroll listener: drives hero 300ms impact trigger & direct GPU chessboard parallax
  useEffect(() => {
    let scrollTickPending = false;

    const syncScrollState = () => {
      scrollTickPending = false;
      const currentY = window.scrollY || window.pageYOffset || 0;

      if (chessboardBackdropRef.current) {
        const parallaxY = computeChessboardParallaxY(currentY, 0.14, 110);
        chessboardBackdropRef.current.style.transform = `translate3d(0, ${parallaxY.toFixed(1)}px, 0)`;
      }

      if (currentY >= 24) {
        isTapLockedRef.current = false;
      }

      const action = evaluateScrollTrigger({
        scrollY: currentY,
        isActive: isActiveRef.current,
        isHovering: isHoveringRef.current,
        isTapLocked: isTapLockedRef.current,
      });

      if (action === 'trigger') {
        triggerImpactSequence();
      } else if (action === 'reset') {
        resetToNormal();
      }
    };

    const onScroll = () => {
      if (!scrollTickPending) {
        scrollTickPending = true;
        requestAnimationFrame(syncScrollState);
      }
    };

    syncScrollState();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelImpactAnimation();
    };
  }, [cancelImpactAnimation, resetToNormal, triggerImpactSequence]);

  // Bi-directional IntersectionObserver: resets data-visible on exit so boxes animate in again on scroll up & down
  useEffect(() => {
    const container = hubRef.current;
    if (!container) return;

    const animatedNodes = container.querySelectorAll<HTMLElement>('[data-scroll-animate]');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.setAttribute('data-visible', entry.isIntersecting ? 'true' : 'false');
        }
      },
      { threshold: 0.06 }
    );

    animatedNodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const handlePortraitPointerEnter = useCallback(() => {
    isHoveringRef.current = true;
    triggerImpactSequence();
  }, [triggerImpactSequence]);

  const handlePortraitPointerLeave = useCallback(() => {
    isHoveringRef.current = false;
    const currentY = window.scrollY || window.pageYOffset || 0;
    if (currentY < 16 && !isTapLockedRef.current) {
      resetToNormal();
    }
  }, [resetToNormal]);

  const handlePortraitTap = useCallback(() => {
    const currentY = window.scrollY || window.pageYOffset || 0;
    if (currentY < 24 && isActiveRef.current && isTapLockedRef.current) {
      resetToNormal();
      return;
    }
    isTapLockedRef.current = true;
    triggerImpactSequence();
  }, [resetToNormal, triggerImpactSequence]);

  const handleScrollIndicatorClick = useCallback(() => {
    triggerImpactSequence();
    hubRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [triggerImpactSequence]);

  return (
    <div className="min-h-[100dvh] w-full bg-white">
      <main data-testid="app-shell" className="relative min-h-[100dvh] w-full bg-white">
        {/* Pure White Landing Hero + Silent 300ms Impact-Frame Jumpscare */}
        <HeroSection
          phase={heroPhase}
          onPortraitPointerEnter={handlePortraitPointerEnter}
          onPortraitPointerLeave={handlePortraitPointerLeave}
          onPortraitTap={handlePortraitTap}
          onScrollIndicatorClick={handleScrollIndicatorClick}
        />

        {/* Exact-height Chessboard Strip (24px = 2 full 12px rows on mobile, 36px = 3 full rows on desktop) */}
        <div
          aria-hidden="true"
          data-testid="chessboard-divider-strip"
          className="chessboard-strip box-content h-[24px] w-full border-y-[3px] border-black md:h-[36px]"
        />

        {/* Chessboard & Links Hub */}
        <div
          id="hub-content"
          ref={hubRef}
          className="relative w-full overflow-hidden bg-white px-4 pt-10 pb-16 md:px-10 md:py-20 lg:px-16 lg:py-24"
        >
          {/* Smooth Scroll-Parallax Chessboard Backdrop */}
          <ChessboardBackdrop backdropRef={chessboardBackdropRef} />

          {/* Foreground Hub Content: stacked on mobile, 12-col split on desktop */}
          <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-9 lg:grid lg:grid-cols-12 lg:items-start lg:gap-10">
            <div className="lg:col-span-7">
              <PodcastGrid podcasts={PODCAST_CARDS} />
            </div>

            <div className="lg:col-span-5">
              <SocialLinksList links={SOCIAL_LINKS} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
