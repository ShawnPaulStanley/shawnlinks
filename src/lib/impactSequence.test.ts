import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeChessboardParallaxY,
  computeHahaRowOffset,
  evaluateScrollTrigger,
  getImpactPhaseAtElapsed,
  getLinkAttributes,
  getVisualForPhase,
  stepDvdBounce,
} from './impactSequence';

test('300ms impact sequence steps through exact 100ms phases', () => {
  assert.equal(getImpactPhaseAtElapsed(-1), 'normal');
  assert.equal(getImpactPhaseAtElapsed(0), 'impact-1');
  assert.equal(getImpactPhaseAtElapsed(99), 'impact-1');
  assert.equal(getImpactPhaseAtElapsed(100), 'impact-2');
  assert.equal(getImpactPhaseAtElapsed(199), 'impact-2');
  assert.equal(getImpactPhaseAtElapsed(200), 'impact-3');
  assert.equal(getImpactPhaseAtElapsed(299), 'impact-3');
  assert.equal(getImpactPhaseAtElapsed(300), 'one-eye');
  assert.equal(getImpactPhaseAtElapsed(1000), 'one-eye');
});

test('visual definitions match requested filters and scales per frame', () => {
  const f1 = getVisualForPhase('impact-1');
  assert.equal(f1.filter, 'invert(1) contrast(250%)');
  assert.match(f1.transform, /scale\(1\.08\)/);
  assert.match(f1.transform, /4px/);

  const f2 = getVisualForPhase('impact-2');
  assert.equal(f2.backgroundClass, 'bg-black');
  assert.equal(f2.filter, 'invert(0) contrast(300%) brightness(150%)');

  const settled = getVisualForPhase('one-eye');
  assert.equal(settled.imageSrc, 'one-eye');
  assert.equal(settled.filter, 'none');
  assert.match(settled.transform, /scale\(1\)/);
});

test('scroll trigger activates past threshold and resets cleanly at top', () => {
  assert.equal(
    evaluateScrollTrigger({ scrollY: 10, isActive: false, isHovering: false, isTapLocked: false }),
    'hold'
  );
  assert.equal(
    evaluateScrollTrigger({ scrollY: 28, isActive: false, isHovering: false, isTapLocked: false }),
    'trigger'
  );
  assert.equal(
    evaluateScrollTrigger({ scrollY: 120, isActive: true, isHovering: false, isTapLocked: false }),
    'hold'
  );
  assert.equal(
    evaluateScrollTrigger({ scrollY: 0, isActive: true, isHovering: true, isTapLocked: false }),
    'hold'
  );
  assert.equal(
    evaluateScrollTrigger({ scrollY: 0, isActive: true, isHovering: false, isTapLocked: false }),
    'reset'
  );
});

test('opposing HAHA rows move in opposite directions based on row parity', () => {
  const evenOffset = computeHahaRowOffset(0, 120, 0.35, 300);
  const oddOffset = computeHahaRowOffset(1, 120, 0.35, 300);
  assert.ok(evenOffset > 0, 'even row should slide right (positive)');
  assert.ok(oddOffset < 0, 'odd row should slide left (negative)');
});

test('link attributes distinguish external URLs from mailto links', () => {
  const yt = getLinkAttributes('https://youtube.com/@shawn');
  assert.equal(yt.href, 'https://youtube.com/@shawn');
  assert.equal(yt.target, '_blank');
  assert.equal(yt.rel, 'noopener noreferrer');

  const mail = getLinkAttributes('mailto:hello@example.com');
  assert.equal(mail.href, 'mailto:hello@example.com');
  assert.equal(mail.target, undefined);
  assert.equal(mail.rel, undefined);
});

test('chessboard vertical parallax clamps smoothly and starts at 0', () => {
  assert.equal(computeChessboardParallaxY(0), 0);
  assert.equal(computeChessboardParallaxY(-10), 0);
  assert.ok(computeChessboardParallaxY(200, 0.14, 110) < 0);
  assert.equal(computeChessboardParallaxY(5000, 0.14, 110), -110);
});

test('DVD bounce reflects velocity cleanly off container edges', () => {
  const rightHit = stepDvdBounce(
    { x: 295, y: 100, vx: 120, vy: 90 },
    0.1,
    400,
    600,
    100,
    50
  );
  assert.equal(rightHit.x, 300);
  assert.equal(rightHit.vx, -120);
  assert.equal(rightHit.vy, 90);

  const topHit = stepDvdBounce(
    { x: 50, y: 2, vx: -120, vy: -90 },
    0.1,
    400,
    600,
    100,
    50
  );
  assert.equal(topHit.y, 0);
  assert.equal(topHit.vy, 90);

  // Obstacle collision: moving up into portrait bottom edge reflects downward without passing through
  const faceObstacle = { left: 100, top: 200, right: 300, bottom: 420 };
  const hitBottomOfFace = stepDvdBounce(
    { x: 150, y: 424, vx: 100, vy: -100 },
    0.1,
    400,
    700,
    80,
    36,
    [faceObstacle]
  );
  assert.equal(hitBottomOfFace.y, 420);
  assert.equal(hitBottomOfFace.vy, 100);

  // Obstacle collision: moving right into left side of SHAWN text reflects left
  const textObstacle = { left: 120, top: 80, right: 280, bottom: 160 };
  const hitLeftOfText = stepDvdBounce(
    { x: 35, y: 100, vx: 120, vy: 0 },
    0.1,
    400,
    700,
    80,
    36,
    [textObstacle]
  );
  assert.equal(hitLeftOfText.x, 40);
  assert.equal(hitLeftOfText.vx, -120);
});
