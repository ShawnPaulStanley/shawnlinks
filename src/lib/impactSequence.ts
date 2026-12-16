export type HeroVisualPhase =
  | 'normal'
  | 'impact-1'
  | 'impact-2'
  | 'impact-3'
  | 'one-eye';

export const HERO_SCROLL_TRIGGER_PX = 24;
export const HERO_SCROLL_RESET_PX = 16;
export const IMPACT_FRAME_STEP_MS = 100;
export const IMPACT_TOTAL_DURATION_MS = 300;

export interface ImpactFrameVisual {
  backgroundClass: string;
  imageSrc: 'normal' | 'one-eye';
  filter: string;
  transform: string;
  textFilter: string;
  showSpeedlines: boolean;
}

/**
 * Computes the exact phase for an elapsed timestamp during the 300ms
 * silent manga/anime impact-frame sequence.
 */
export function getImpactPhaseAtElapsed(elapsedMs: number): HeroVisualPhase {
  if (elapsedMs < 0) return 'normal';
  if (elapsedMs < IMPACT_FRAME_STEP_MS) return 'impact-1';
  if (elapsedMs < IMPACT_FRAME_STEP_MS * 2) return 'impact-2';
  if (elapsedMs < IMPACT_TOTAL_DURATION_MS) return 'impact-3';
  return 'one-eye';
}

/**
 * Returns deterministic visual styling for each phase of the hero portrait.
 */
export function getVisualForPhase(phase: HeroVisualPhase): ImpactFrameVisual {
  switch (phase) {
    case 'impact-1':
      // 0ms-100ms: inverted high-contrast flash + 1.08x scale punch + 4px horizontal jitter
      return {
        backgroundClass: 'bg-black',
        imageSrc: 'normal',
        filter: 'invert(1) contrast(250%)',
        transform: 'translate3d(4px, 0, 0) scale(1.08)',
        textFilter: 'invert(1) contrast(250%)',
        showSpeedlines: true,
      };
    case 'impact-2':
      // 100ms-200ms: pure black background, stark white silhouette contrast, opposite micro-shake
      return {
        backgroundClass: 'bg-black',
        imageSrc: 'one-eye',
        filter: 'invert(0) contrast(300%) brightness(150%)',
        transform: 'translate3d(-5px, 2px, 0) scale(1.04)',
        textFilter: 'invert(1) contrast(300%) brightness(150%)',
        showSpeedlines: true,
      };
    case 'impact-3':
      // 200ms-300ms: final rapid inverted frame flash before locking onto one-eye
      return {
        backgroundClass: 'bg-white',
        imageSrc: 'one-eye',
        filter: 'invert(1) contrast(260%)',
        transform: 'translate3d(3px, -2px, 0) scale(1.02)',
        textFilter: 'invert(0) contrast(260%)',
        showSpeedlines: true,
      };
    case 'one-eye':
      return {
        backgroundClass: 'bg-white',
        imageSrc: 'one-eye',
        filter: 'none',
        transform: 'translate3d(0, 0, 0) scale(1)',
        textFilter: 'none',
        showSpeedlines: false,
      };
    case 'normal':
    default:
      return {
        backgroundClass: 'bg-white',
        imageSrc: 'normal',
        filter: 'none',
        transform: 'translate3d(0, 0, 0) scale(1)',
        textFilter: 'none',
        showSpeedlines: false,
      };
  }
}

/**
 * Determines whether scroll position should trigger or reset the one-eye transformation.
 */
export function evaluateScrollTrigger(params: {
  scrollY: number;
  isActive: boolean;
  isHovering: boolean;
  isTapLocked: boolean;
}): 'trigger' | 'reset' | 'hold' {
  const { scrollY, isActive, isHovering, isTapLocked } = params;

  if (scrollY >= HERO_SCROLL_TRIGGER_PX && !isActive) {
    return 'trigger';
  }

  if (scrollY < HERO_SCROLL_RESET_PX && isActive && !isHovering && !isTapLocked) {
    return 'reset';
  }

  return 'hold';
}

/**
 * Computes opposing horizontal parallax translation (in px) for repeating HAHA rows.
 * Odd-numbered rows (1, 3, 5...) slide left (negative); even-numbered rows (0, 2, 4...) slide right (positive).
 */
export function computeHahaRowOffset(
  rowIndex: number,
  scrollY: number,
  speedFactor = 0.34,
  wrapSpanPx = 280
): number {
  const isOddRow = rowIndex % 2 === 1;
  const direction = isOddRow ? -1 : 1;
  const rowSpeedMultiplier = 1 + (rowIndex % 3) * 0.16;
  const rawDistance = scrollY * speedFactor * rowSpeedMultiplier;
  const wrappedDistance = wrapSpanPx > 0 ? rawDistance % wrapSpanPx : rawDistance;
  // Center around 0 with seamless loop margin
  return direction * wrappedDistance;
}

/**
 * Computes clamped vertical GPU parallax offset for the chessboard grid backdrop.
 */
export function computeChessboardParallaxY(
  scrollY: number,
  speedFactor = 0.14,
  maxOffsetPx = 110
): number {
  if (scrollY <= 0) return 0;
  return Math.max(-maxOffsetPx, Math.min(0, -scrollY * speedFactor));
}

export interface DvdBounceState {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface BounceRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function rectsOverlap(a: BounceRect, b: BounceRect): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

/**
 * Advances DVD-style bouncing coordinates within [0, maxX] x [0, maxY],
 * reflecting velocity cleanly off all four container edges AND any solid obstacles
 * (such as the SHAWN text and portrait face) via axis-separated AABB resolution.
 */
export function stepDvdBounce(
  state: DvdBounceState,
  dtSeconds: number,
  boundsWidth: number,
  boundsHeight: number,
  itemWidth: number,
  itemHeight: number,
  obstacles: BounceRect[] = []
): DvdBounceState {
  const maxX = Math.max(0, boundsWidth - itemWidth);
  const maxY = Math.max(0, boundsHeight - itemHeight);

  let nextX = state.x + state.vx * dtSeconds;
  let nextY = state.y;
  let nextVx = state.vx;
  let nextVy = state.vy;

  // 1. Resolve outer X bounds
  if (nextX <= 0) {
    nextX = 0;
    nextVx = Math.abs(nextVx);
  } else if (nextX >= maxX) {
    nextX = maxX;
    nextVx = -Math.abs(nextVx);
  }

  // 2. Resolve X collisions against obstacles
  for (const obs of obstacles) {
    const box: BounceRect = {
      left: nextX,
      top: nextY,
      right: nextX + itemWidth,
      bottom: nextY + itemHeight,
    };
    if (rectsOverlap(box, obs)) {
      const pushLeft = box.right - obs.left;
      const pushRight = obs.right - box.left;
      if (state.vx > 0 || (state.vx === 0 && pushLeft <= pushRight)) {
        nextX = Math.max(0, obs.left - itemWidth);
        nextVx = -Math.abs(nextVx);
      } else {
        nextX = Math.min(maxX, obs.right);
        nextVx = Math.abs(nextVx);
      }
    }
  }

  // 3. Move & resolve outer Y bounds
  nextY = state.y + nextVy * dtSeconds;
  if (nextY <= 0) {
    nextY = 0;
    nextVy = Math.abs(nextVy);
  } else if (nextY >= maxY) {
    nextY = maxY;
    nextVy = -Math.abs(nextVy);
  }

  // 4. Resolve Y collisions against obstacles
  for (const obs of obstacles) {
    const box: BounceRect = {
      left: nextX,
      top: nextY,
      right: nextX + itemWidth,
      bottom: nextY + itemHeight,
    };
    if (rectsOverlap(box, obs)) {
      const pushUp = box.bottom - obs.top;
      const pushDown = obs.bottom - box.top;
      if (state.vy > 0 || (state.vy === 0 && pushUp <= pushDown)) {
        nextY = Math.max(0, obs.top - itemHeight);
        nextVy = -Math.abs(nextVy);
      } else {
        nextY = Math.min(maxY, obs.bottom);
        nextVy = Math.abs(nextVy);
      }
    }
  }

  return { x: nextX, y: nextY, vx: nextVx, vy: nextVy };
}

/**
 * Formats external vs mailto links cleanly for safe anchor rendering.
 */
export function getLinkAttributes(url: string): {
  href: string;
  target?: '_blank';
  rel?: 'noopener noreferrer';
} {
  const trimmed = url.trim();
  const isMailOrTel =
    trimmed.startsWith('mailto:') || trimmed.startsWith('tel:') || trimmed.startsWith('#');
  if (isMailOrTel) {
    return { href: trimmed };
  }
  return {
    href: trimmed,
    target: '_blank',
    rel: 'noopener noreferrer',
  };
}
