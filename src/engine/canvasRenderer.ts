import type { AspectRatio, AudienceId, PlanetProp, QuestionItem, ReviewData, ThemeId } from '../types';
import { QUESTIONS } from '../data/questions';
import { AUDIENCE_PRESETS } from '../data/themes';
import { renderNonPrinceTheme } from './themeRenderers';

export type SlideKind = 'intro' | 'question' | 'outro';

export interface SlideItem {
  kind: SlideKind;
  question?: QuestionItem;
  answer?: string;
  index: number; // 0-based across all slides
  questionOrder?: number; // 1-based among included questions
  totalQuestions: number;
}

interface Star {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  warm: boolean;
}

// Deterministic pseudo-random generator for stable starfields & craters
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STAR_FIELD: Star[] = (() => {
  const rand = mulberry32(20260612);
  const stars: Star[] = [];
  for (let i = 0; i < 150; i++) {
    stars.push({
      x: rand(),
      y: rand(),
      size: 0.7 + rand() * 2.2,
      phase: rand() * Math.PI * 2,
      speed: 0.6 + rand() * 1.8,
      warm: rand() > 0.35,
    });
  }
  return stars;
})();

export function buildSlides(
  data: ReviewData,
  includeUnanswered: boolean,
  audience: AudienceId = 'all'
): SlideItem[] {
  const preset = AUDIENCE_PRESETS.find((a) => a.id === audience);
  const audiencePool =
    preset && preset.questionIds.length > 0
      ? QUESTIONS.filter((q) => preset.questionIds.includes(q.id))
      : QUESTIONS;

  const activeQuestions = includeUnanswered
    ? audiencePool
    : audiencePool.filter((q) => (data.answers[q.id] ?? '').trim().length > 0);

  const selected = activeQuestions.length > 0 ? activeQuestions : audiencePool.slice(0, 1);
  const slides: SlideItem[] = [];

  slides.push({
    kind: 'intro',
    index: 0,
    totalQuestions: selected.length,
  });

  selected.forEach((q, idx) => {
    slides.push({
      kind: 'question',
      question: q,
      answer: (data.answers[q.id] ?? '').trim(),
      index: idx + 1,
      questionOrder: idx + 1,
      totalQuestions: selected.length,
    });
  });

  slides.push({
    kind: 'outro',
    index: selected.length + 1,
    answer: (data.answers[40] ?? '').trim(),
    totalQuestions: selected.length,
  });

  return slides;
}

export function getCanvasDimensions(aspectRatio: AspectRatio): { width: number; height: number } {
  return aspectRatio === '9:16' ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 };
}

function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

function easeInOutSine(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return -(Math.cos(Math.PI * clamped) - 1) / 2;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  if (!text) return [];
  const lines: string[] = [];
  let current = '';

  for (const char of Array.from(text)) {
    if (char === '\n') {
      lines.push(current);
      current = '';
      if (lines.length >= maxLines) break;
      continue;
    }
    const test = current + char;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = char;
      if (lines.length >= maxLines) {
        break;
      }
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawStarrySky(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  globalTime: number,
  slideIndex: number
): void {
  // Deep storybook watercolor night sky
  const bg = ctx.createLinearGradient(0, 0, w * 0.35, h);
  bg.addColorStop(0, '#070C1F');
  bg.addColorStop(0.45, '#111A3A');
  bg.addColorStop(0.82, '#1A2550');
  bg.addColorStop(1, '#242D5C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft watercolor nebula washes that shift gently per planet
  const nebulaShift = (slideIndex * 0.19) % 1;
  const neb1 = ctx.createRadialGradient(
    w * (0.2 + nebulaShift * 0.3),
    h * 0.28,
    0,
    w * (0.2 + nebulaShift * 0.3),
    h * 0.28,
    Math.max(w, h) * 0.52
  );
  neb1.addColorStop(0, 'rgba(92, 118, 212, 0.16)');
  neb1.addColorStop(0.55, 'rgba(62, 74, 152, 0.06)');
  neb1.addColorStop(1, 'rgba(10, 15, 38, 0)');
  ctx.fillStyle = neb1;
  ctx.fillRect(0, 0, w, h);

  const neb2 = ctx.createRadialGradient(
    w * (0.82 - nebulaShift * 0.25),
    h * 0.72,
    0,
    w * (0.82 - nebulaShift * 0.25),
    h * 0.72,
    Math.max(w, h) * 0.45
  );
  neb2.addColorStop(0, 'rgba(232, 186, 116, 0.11)');
  neb2.addColorStop(0.6, 'rgba(145, 98, 160, 0.05)');
  neb2.addColorStop(1, 'rgba(10, 15, 38, 0)');
  ctx.fillStyle = neb2;
  ctx.fillRect(0, 0, w, h);

  // Twinkling stars with gentle parallax drift
  const driftX = (globalTime * 8) % w;
  for (const s of STAR_FIELD) {
    const sx = (s.x * w - driftX + w) % w;
    const sy = s.y * h;
    const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(globalTime * s.speed + s.phase));

    ctx.save();
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = s.warm ? '#FFF2CC' : '#D9E8FF';
    ctx.beginPath();
    ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
    ctx.fill();

    // Four-point starlight sparkle on brighter stars
    if (s.size > 2.2) {
      ctx.strokeStyle = s.warm ? 'rgba(255, 240, 190, 0.65)' : 'rgba(210, 230, 255, 0.65)';
      ctx.lineWidth = 1;
      const arm = s.size * 3.1 * twinkle;
      ctx.beginPath();
      ctx.moveTo(sx - arm, sy);
      ctx.lineTo(sx + arm, sy);
      ctx.moveTo(sx, sy - arm);
      ctx.lineTo(sx, sy + arm);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Occasional shooting star
  const meteorCycle = globalTime % 7.5;
  if (meteorCycle < 1.1) {
    const p = meteorCycle / 1.1;
    const startX = w * 0.78;
    const startY = h * 0.12;
    const mx = startX - p * w * 0.32;
    const my = startY + p * h * 0.18;
    const alpha = Math.sin(p * Math.PI) * 0.75;

    ctx.save();
    const grad = ctx.createLinearGradient(mx, my, mx + 120, my - 65);
    grad.addColorStop(0, `rgba(255, 246, 210, ${alpha})`);
    grad.addColorStop(1, 'rgba(255, 246, 210, 0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx + 120, my - 65);
    ctx.stroke();
    ctx.restore();
  }
}

function drawPaperCrane(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  time: number,
  phase: number
): void {
  const flap = Math.sin(time * 5.2 + phase);
  const bob = Math.sin(time * 2.6 + phase) * 4 * scale;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);

  // Soft warm glow around crane
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 42);
  glow.addColorStop(0, 'rgba(255, 246, 220, 0.32)');
  glow.addColorStop(1, 'rgba(255, 246, 220, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.fill();

  // Back wing (slightly darker folded paper)
  const backWingY = -22 - flap * 14;
  ctx.fillStyle = '#E5D3B3';
  ctx.beginPath();
  ctx.moveTo(-4, -2);
  ctx.lineTo(-22, backWingY);
  ctx.lineTo(12, -5);
  ctx.closePath();
  ctx.fill();

  // Origami body (central diamond)
  ctx.fillStyle = '#FFF8EB';
  ctx.beginPath();
  ctx.moveTo(-20, 4);
  ctx.lineTo(2, -7);
  ctx.lineTo(22, 2);
  ctx.lineTo(0, 10);
  ctx.closePath();
  ctx.fill();

  // Body shadow fold
  ctx.fillStyle = '#EFE0C6';
  ctx.beginPath();
  ctx.moveTo(-20, 4);
  ctx.lineTo(0, 10);
  ctx.lineTo(22, 2);
  ctx.lineTo(2, 2);
  ctx.closePath();
  ctx.fill();

  // Tail (pointing left-up)
  ctx.fillStyle = '#F7EBD4';
  ctx.beginPath();
  ctx.moveTo(-16, 2);
  ctx.lineTo(-34, -13);
  ctx.lineTo(-10, -2);
  ctx.closePath();
  ctx.fill();

  // Neck & Head (pointing right-up)
  ctx.fillStyle = '#FFFDF7';
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(29, -15);
  ctx.lineTo(21, 3);
  ctx.closePath();
  ctx.fill();

  // Beak
  ctx.fillStyle = '#EBD8B5';
  ctx.beginPath();
  ctx.moveTo(29, -15);
  ctx.lineTo(37, -11);
  ctx.lineTo(26, -10);
  ctx.closePath();
  ctx.fill();

  // Front wing (main flapping origami facet)
  const frontWingY = -26 + flap * 17;
  ctx.fillStyle = '#FFFDF7';
  ctx.beginPath();
  ctx.moveTo(-8, 2);
  ctx.lineTo(-16, frontWingY);
  ctx.lineTo(14, -1);
  ctx.closePath();
  ctx.fill();

  // Delicate crease lines
  ctx.strokeStyle = 'rgba(182, 152, 108, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-8, 2);
  ctx.lineTo(-16, frontWingY);
  ctx.lineTo(14, -1);
  ctx.moveTo(-20, 4);
  ctx.lineTo(22, 2);
  ctx.stroke();

  ctx.restore();
}

function drawLittlePrinceWithCranes(
  ctx: CanvasRenderingContext2D,
  princeX: number,
  princeY: number,
  scale: number,
  time: number
): void {
  const hoverY = Math.sin(time * 2.2) * 7 * scale;
  const px = princeX;
  const py = princeY + hoverY;

  // Positions of the two paper cranes pulling the Little Prince forward-right
  const crane1X = px + 112 * scale;
  const crane1Y = py - 88 * scale;
  const crane2X = px + 158 * scale;
  const crane2Y = py - 44 * scale;

  // Hand anchor where strings meet
  const handX = px + 18 * scale;
  const handY = py - 24 * scale;

  // Glowing golden stardust trail behind the Little Prince
  ctx.save();
  for (let i = 1; i <= 14; i++) {
    const t = i / 14;
    const tx = px - i * 16 * scale;
    const ty = py + 10 * scale + Math.sin(time * 3.5 - i * 0.45) * 9 * scale;
    const alpha = (1 - t) * 0.55;
    ctx.fillStyle = `rgba(255, 224, 138, ${alpha})`;
    ctx.beginPath();
    ctx.arc(tx, ty, (3.2 - t * 2.2) * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Luminous golden strings connecting hand to both paper cranes
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 232, 165, 0.72)';
  ctx.lineWidth = 1.6 * scale;
  ctx.shadowColor = 'rgba(255, 220, 120, 0.7)';
  ctx.shadowBlur = 6;

  // String 1
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(
    (handX + crane1X) * 0.5 - 10 * scale,
    (handY + crane1Y) * 0.5 + 16 * scale,
    crane1X - 4 * scale,
    crane1Y + 4 * scale + Math.sin(time * 2.6) * 4 * scale
  );
  ctx.stroke();

  // String 2
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(
    (handX + crane2X) * 0.5,
    (handY + crane2Y) * 0.5 + 14 * scale,
    crane2X - 4 * scale,
    crane2Y + 4 * scale + Math.sin(time * 2.6 + 1.5) * 4 * scale
  );
  ctx.stroke();
  ctx.restore();

  // Draw the two paper cranes
  drawPaperCrane(ctx, crane1X, crane1Y, scale * 0.92, time, 0);
  drawPaperCrane(ctx, crane2X, crane2Y, scale * 0.84, time, 1.5);

  // Draw the Little Prince
  ctx.save();
  ctx.translate(px, py);
  ctx.scale(scale, scale);
  ctx.rotate(0.14 + Math.sin(time * 2.2) * 0.04);

  // Flowing golden scarf trailing behind in the wind
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-4, -14);
  for (let i = 1; i <= 8; i++) {
    const sx = -4 - i * 11;
    const sy = -14 + Math.sin(time * 5.5 - i * 0.65) * (3 + i * 1.1) + i * 0.7;
    ctx.lineTo(sx, sy);
  }
  for (let i = 8; i >= 1; i--) {
    const sx = -4 - i * 11;
    const sy = -7 + Math.sin(time * 5.5 - i * 0.65) * (3 + i * 1.1) + i * 1.0;
    ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  const scarfGrad = ctx.createLinearGradient(-4, -14, -92, -6);
  scarfGrad.addColorStop(0, '#F6C648');
  scarfGrad.addColorStop(1, '#FBE28A');
  ctx.fillStyle = scarfGrad;
  ctx.fill();
  ctx.restore();

  // Boots & legs (mid-air floating posture)
  ctx.strokeStyle = '#1E2C3A';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 18);
  ctx.lineTo(-14, 34);
  ctx.moveTo(4, 18);
  ctx.lineTo(-2, 37);
  ctx.stroke();

  // Long emerald-teal storybook coat
  ctx.fillStyle = '#2F6668';
  ctx.beginPath();
  ctx.moveTo(-10, -14);
  ctx.lineTo(9, -14);
  ctx.lineTo(14, 20);
  ctx.lineTo(-16, 22);
  ctx.closePath();
  ctx.fill();

  // Golden coat trim & buttons
  ctx.strokeStyle = '#E8C15A';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-15, 21);
  ctx.lineTo(13, 19);
  ctx.stroke();

  // Raised arm gripping the paper crane strings
  ctx.strokeStyle = '#2F6668';
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(5, -10);
  ctx.lineTo(18, -24);
  ctx.stroke();

  // Hand
  ctx.fillStyle = '#FBE2C8';
  ctx.beginPath();
  ctx.arc(19, -25, 3.6, 0, Math.PI * 2);
  ctx.fill();

  // Scarf wrap around neck
  ctx.fillStyle = '#F5C443';
  ctx.beginPath();
  ctx.roundRect(-10, -17, 20, 7, 3.5);
  ctx.fill();

  // Head
  ctx.fillStyle = '#FBE2C8';
  ctx.beginPath();
  ctx.arc(0, -27, 11.5, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheek & gentle eye
  ctx.fillStyle = 'rgba(235, 130, 125, 0.35)';
  ctx.beginPath();
  ctx.arc(5, -24, 2.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2C221E';
  ctx.beginPath();
  ctx.arc(5, -28, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Iconic windswept golden hair
  ctx.fillStyle = '#F7D259';
  ctx.beginPath();
  ctx.arc(-1, -30, 11.5, Math.PI * 0.92, Math.PI * 2.02);
  ctx.lineTo(13, -34);
  ctx.lineTo(7, -38);
  ctx.lineTo(10, -43);
  ctx.lineTo(2, -40);
  ctx.lineTo(-2, -45);
  ctx.lineTo(-6, -39);
  ctx.lineTo(-14, -41);
  ctx.lineTo(-11, -34);
  ctx.lineTo(-16, -31);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawPlanetProp(
  ctx: CanvasRenderingContext2D,
  prop: PlanetProp,
  cx: number,
  topY: number,
  scale: number,
  time: number
): void {
  ctx.save();
  ctx.translate(cx, topY);
  ctx.scale(scale, scale);

  switch (prop) {
    case 'rose': {
      // Stem & leaves
      ctx.strokeStyle = '#5CA86E';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.quadraticCurveTo(-3, -12, 0, -24);
      ctx.stroke();

      ctx.fillStyle = '#6BBE7D';
      ctx.beginPath();
      ctx.ellipse(-6, -10, 6, 3, -0.5, 0, Math.PI * 2);
      ctx.ellipse(6, -13, 5.5, 2.8, 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Rose bloom
      ctx.fillStyle = '#E85A6B';
      ctx.beginPath();
      ctx.arc(0, -27, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FF8FA0';
      ctx.beginPath();
      ctx.arc(-2, -29, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Glass bell jar dome
      ctx.strokeStyle = 'rgba(220, 240, 255, 0.75)';
      ctx.fillStyle = 'rgba(210, 235, 255, 0.14)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -24, 18, Math.PI, 0);
      ctx.lineTo(18, 4);
      ctx.lineTo(-18, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glass highlight
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -24, 14, Math.PI * 1.15, Math.PI * 1.45);
      ctx.stroke();
      break;
    }
    case 'lamppost': {
      ctx.strokeStyle = '#3B425C';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0, 5);
      ctx.lineTo(0, -36);
      ctx.lineTo(10, -36);
      ctx.stroke();

      // Glowing lantern bulb
      const pulse = 0.85 + 0.15 * Math.sin(time * 3.5);
      const lampGlow = ctx.createRadialGradient(10, -31, 2, 10, -31, 28 * pulse);
      lampGlow.addColorStop(0, 'rgba(255, 232, 140, 0.95)');
      lampGlow.addColorStop(0.45, 'rgba(255, 210, 100, 0.35)');
      lampGlow.addColorStop(1, 'rgba(255, 210, 100, 0)');
      ctx.fillStyle = lampGlow;
      ctx.beginPath();
      ctx.arc(10, -31, 28 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath();
      ctx.arc(10, -31, 5.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'volcano': {
      ctx.fillStyle = '#6E4C4B';
      ctx.beginPath();
      ctx.moveTo(-22, 6);
      ctx.lineTo(-7, -22);
      ctx.lineTo(7, -22);
      ctx.lineTo(22, 6);
      ctx.closePath();
      ctx.fill();

      // Tiny warm lava glow
      ctx.fillStyle = '#F28B50';
      ctx.beginPath();
      ctx.ellipse(0, -22, 6.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Gentle drifting smoke puffs
      for (let i = 0; i < 3; i++) {
        const rise = ((time * 12 + i * 10) % 30);
        const alpha = (1 - rise / 30) * 0.45;
        ctx.fillStyle = `rgba(235, 225, 240, ${alpha})`;
        ctx.beginPath();
        ctx.arc(Math.sin(time * 2 + i) * 5, -28 - rise, 4 + rise * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'baobab': {
      ctx.strokeStyle = '#7A5844';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(0, -20);
      ctx.moveTo(0, -14);
      ctx.lineTo(-10, -25);
      ctx.moveTo(0, -16);
      ctx.lineTo(10, -24);
      ctx.stroke();

      ctx.fillStyle = '#73B888';
      ctx.beginPath();
      ctx.arc(0, -28, 12, 0, Math.PI * 2);
      ctx.arc(-11, -24, 8.5, 0, Math.PI * 2);
      ctx.arc(11, -24, 8.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'house': {
      ctx.fillStyle = '#F2E3C9';
      ctx.fillRect(-15, -18, 30, 23);
      ctx.fillStyle = '#C96B5E';
      ctx.beginPath();
      ctx.moveTo(-20, -17);
      ctx.lineTo(0, -34);
      ctx.lineTo(20, -17);
      ctx.closePath();
      ctx.fill();
      // Lit golden window
      ctx.fillStyle = '#FFE28A';
      ctx.fillRect(-5, -12, 10, 10);
      break;
    }
    case 'compass': {
      ctx.strokeStyle = '#F4D58D';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -22, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 5);
      ctx.lineTo(0, -8);
      ctx.stroke();
      ctx.fillStyle = '#FFE499';
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(4, -22);
      ctx.lineTo(0, -10);
      ctx.lineTo(-4, -22);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'book': {
      ctx.fillStyle = '#FFF5DF';
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.quadraticCurveTo(-12, -16, -22, -10);
      ctx.lineTo(-20, 4);
      ctx.quadraticCurveTo(-10, -2, 0, 5);
      ctx.quadraticCurveTo(10, -2, 20, 4);
      ctx.lineTo(22, -10);
      ctx.quadraticCurveTo(12, -16, 0, -6);
      ctx.fill();
      // Rising starlight from book
      const glow = 0.6 + 0.4 * Math.sin(time * 3);
      ctx.fillStyle = `rgba(255, 228, 132, ${glow})`;
      ctx.beginPath();
      ctx.arc(0, -24, 3.2, 0, Math.PI * 2);
      ctx.arc(-8, -19, 2, 0, Math.PI * 2);
      ctx.arc(9, -20, 2.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'music': {
      const floatY = Math.sin(time * 3) * 3;
      ctx.fillStyle = '#FFE184';
      ctx.strokeStyle = '#FFE184';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(-7, -14 + floatY, 5, 3.6, -0.3, 0, Math.PI * 2);
      ctx.ellipse(9, -18 - floatY, 5, 3.6, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-3, -15 + floatY);
      ctx.lineTo(-3, -34 + floatY);
      ctx.lineTo(13, -38 - floatY);
      ctx.lineTo(13, -19 - floatY);
      ctx.stroke();
      break;
    }
    case 'crown': {
      ctx.fillStyle = '#F7CE5B';
      ctx.beginPath();
      ctx.moveTo(-16, 2);
      ctx.lineTo(-19, -18);
      ctx.lineTo(-7, -9);
      ctx.lineTo(0, -24);
      ctx.lineTo(7, -9);
      ctx.lineTo(19, -18);
      ctx.lineTo(16, 2);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'lantern': {
      const sway = Math.sin(time * 2.5) * 2.5;
      const glow = ctx.createRadialGradient(sway, -22, 2, sway, -22, 26);
      glow.addColorStop(0, 'rgba(255, 214, 130, 0.9)');
      glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sway, -22, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFD37D';
      ctx.beginPath();
      ctx.roundRect(sway - 9, -32, 18, 22, 6);
      ctx.fill();
      break;
    }
    case 'teacup': {
      ctx.fillStyle = '#F7ECE1';
      ctx.beginPath();
      ctx.roundRect(-14, -14, 24, 17, [2, 2, 10, 10]);
      ctx.fill();
      ctx.strokeStyle = '#F7ECE1';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(11, -7, 5, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      // Steam curls
      ctx.strokeStyle = 'rgba(255, 245, 230, 0.55)';
      ctx.lineWidth = 1.6;
      for (let i = -1; i <= 1; i += 2) {
        ctx.beginPath();
        ctx.moveTo(i * 4, -18);
        ctx.quadraticCurveTo(i * 4 + Math.sin(time * 3 + i) * 4, -26, i * 4, -34);
        ctx.stroke();
      }
      break;
    }
    case 'telescope': {
      ctx.strokeStyle = '#B89B6A';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(-10, 5);
      ctx.moveTo(0, -14);
      ctx.lineTo(10, 5);
      ctx.stroke();

      ctx.save();
      ctx.translate(0, -16);
      ctx.rotate(-0.48);
      ctx.fillStyle = '#E5C072';
      ctx.fillRect(-16, -4, 34, 8);
      ctx.fillStyle = '#A8D5F0';
      ctx.fillRect(16, -5, 4, 10);
      ctx.restore();
      break;
    }
  }

  ctx.restore();
}

function drawPlanet(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  question: QuestionItem,
  time: number
): void {
  const { palette, hasRing, prop, id } = question;
  const bob = Math.sin(time * 1.4 + id) * 6;
  const y = cy + bob;

  ctx.save();

  // Outer planetary aura
  const aura = ctx.createRadialGradient(cx, y, radius * 0.75, cx, y, radius * 1.65);
  aura.addColorStop(0, palette.glow);
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, y, radius * 1.65, 0, Math.PI * 2);
  ctx.fill();

  // Back half of ring
  if (hasRing && palette.ring) {
    ctx.save();
    ctx.translate(cx, y);
    ctx.rotate(-0.24);
    ctx.strokeStyle = palette.ring;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = radius * 0.1;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 1.62, radius * 0.36, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Planet sphere body with storybook lighting
  const sphereGrad = ctx.createRadialGradient(
    cx - radius * 0.34,
    y - radius * 0.34,
    radius * 0.1,
    cx,
    y,
    radius * 1.08
  );
  sphereGrad.addColorStop(0, palette.highlight);
  sphereGrad.addColorStop(0.55, palette.base);
  sphereGrad.addColorStop(1, palette.shadow);

  ctx.fillStyle = sphereGrad;
  ctx.beginPath();
  ctx.arc(cx, y, radius, 0, Math.PI * 2);
  ctx.fill();

  // Subtle deterministic watercolor craters clipped inside planet
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, y, radius, 0, Math.PI * 2);
  ctx.clip();

  const rand = mulberry32(id * 997 + 13);
  for (let i = 0; i < 6; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = rand() * radius * 0.68;
    const cr = radius * (0.07 + rand() * 0.12);
    const crx = cx + Math.cos(angle) * dist;
    const cry = y + Math.sin(angle) * dist;

    ctx.fillStyle = 'rgba(20, 24, 52, 0.13)';
    ctx.beginPath();
    ctx.ellipse(crx, cry, cr, cr * 0.78, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crescent rim highlight
  ctx.strokeStyle = 'rgba(255, 252, 240, 0.32)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, y, radius - 1.5, Math.PI * 1.05, Math.PI * 1.75);
  ctx.stroke();
  ctx.restore();

  // Front half of ring
  if (hasRing && palette.ring) {
    ctx.save();
    ctx.translate(cx, y);
    ctx.rotate(-0.24);
    ctx.strokeStyle = palette.ring;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = radius * 0.095;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 1.62, radius * 0.36, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  // Storybook prop perched on top of the planet
  drawPlanetProp(ctx, prop, cx, y - radius + 3, radius / 115, time);

  ctx.restore();
}

export function renderSlideFrame(
  ctx: CanvasRenderingContext2D,
  slide: SlideItem,
  data: ReviewData,
  aspectRatio: AspectRatio,
  slideProgress: number, // 0..1 within current slide
  globalTime: number,
  theme: ThemeId = 'little-prince'
): void {
  if (theme !== 'little-prince') {
    renderNonPrinceTheme(theme, ctx, slide, data, aspectRatio, slideProgress, globalTime);
    return;
  }
  const { width: w, height: h } = getCanvasDimensions(aspectRatio);
  const isVertical = aspectRatio === '9:16';

  ctx.clearRect(0, 0, w, h);
  drawStarrySky(ctx, w, h, globalTime, slide.index);

  // Fade envelope for text and planet transitions
  const enterT = easeOutCubic(Math.min(1, slideProgress / 0.18));
  const exitT = slideProgress > 0.85 ? 1 - easeInOutSine((slideProgress - 0.85) / 0.15) : 1;
  const contentAlpha = Math.max(0, Math.min(1, enterT * exitT));

  const serifFont = '"Noto Serif TC", "Songti TC", "PMingLiU", Georgia, serif';
  const sansFont = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';

  if (slide.kind === 'intro') {
    const planetCenterX = isVertical ? w * 0.5 : w * 0.34;
    const planetCenterY = isVertical ? h * 0.44 : h * 0.56;
    const planetRadius = isVertical ? 155 : 170;

    // Draw B-612 opening planet with iconic Rose
    const introPlanet: QuestionItem = {
      ...QUESTIONS[21], // Rose planet
      id: 612,
      planetCode: 'B-612',
      planetTitle: '啟航之星',
      hasRing: true,
    };
    ctx.save();
    ctx.globalAlpha = contentAlpha;
    drawPlanet(ctx, planetCenterX, planetCenterY, planetRadius, introPlanet, globalTime);
    ctx.restore();

    // Little Prince & two paper cranes hovering above B-612
    const princeX = isVertical ? w * 0.38 : w * 0.28;
    const princeY = isVertical ? h * 0.24 : h * 0.28;
    drawLittlePrinceWithCranes(ctx, princeX, princeY, isVertical ? 1.15 : 1.28, globalTime);

    // Title typography
    ctx.save();
    ctx.globalAlpha = contentAlpha;
    const textX = isVertical ? w * 0.5 : w * 0.56;
    const textY = isVertical ? h * 0.65 : h * 0.42;
    ctx.textAlign = isVertical ? 'center' : 'left';

    ctx.fillStyle = '#F4D58D';
    ctx.font = `500 ${isVertical ? 28 : 26}px ${sansFont}`;
    ctx.fillText('ASTEROID B-612 · YEAR IN REVIEW', textX, textY);

    ctx.fillStyle = '#FFF9EC';
    ctx.font = `700 ${isVertical ? 76 : 84}px ${serifFont}`;
    ctx.fillText('2026 星際回顧', textX, textY + (isVertical ? 96 : 102));

    const authorLine = data.authorName.trim()
      ? `${data.authorName.trim()} 的 ${slide.totalQuestions} 顆星球航行日誌`
      : data.subtitle || `${slide.totalQuestions} 顆星球的年度航行`;

    ctx.fillStyle = '#D4DEF7';
    ctx.font = `400 ${isVertical ? 34 : 34}px ${serifFont}`;
    ctx.fillText(authorLine, textX, textY + (isVertical ? 168 : 172));

    ctx.fillStyle = 'rgba(244, 213, 141, 0.72)';
    ctx.font = `400 ${isVertical ? 24 : 22}px ${sansFont}`;
    ctx.fillText('Steph Ango · 40 Questions Year-End Review', textX, textY + (isVertical ? 232 : 235));
    ctx.restore();
    return;
  }

  if (slide.kind === 'outro') {
    // Constellation arc of tiny glowing planets
    ctx.save();
    ctx.globalAlpha = contentAlpha;
    const count = 12;
    ctx.strokeStyle = 'rgba(244, 213, 141, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const px = w * (0.14 + t * 0.72);
      const py = h * (isVertical ? 0.34 : 0.36) - Math.sin(t * Math.PI) * (isVertical ? 110 : 120);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const px = w * (0.14 + t * 0.72);
      const py = h * (isVertical ? 0.34 : 0.36) - Math.sin(t * Math.PI) * (isVertical ? 110 : 120);
      const pal = QUESTIONS[(i * 3) % QUESTIONS.length].palette;
      ctx.fillStyle = pal.highlight;
      ctx.beginPath();
      ctx.arc(px, py, 7 + (i % 3) * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Little Prince flying into 2027
    const flyX = w * (0.28 + easeInOutSine(slideProgress) * 0.32);
    const flyY = h * (isVertical ? 0.24 : 0.25) - easeInOutSine(slideProgress) * 40;
    drawLittlePrinceWithCranes(ctx, flyX, flyY, isVertical ? 1.1 : 1.22, globalTime);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#F4D58D';
    ctx.font = `500 ${isVertical ? 28 : 26}px ${sansFont}`;
    ctx.fillText('2026 · 星海終章', w * 0.5, h * (isVertical ? 0.5 : 0.54));

    const closingQuote =
      slide.answer && slide.answer.length > 0
        ? `「${slide.answer}」`
        : '「真正重要的東西，用眼睛是看不見的。」';

    ctx.fillStyle = '#FFF9EC';
    ctx.font = `600 ${isVertical ? 44 : 46}px ${serifFont}`;
    const quoteLines = wrapText(ctx, closingQuote, w * 0.78, 4);
    quoteLines.forEach((line, idx) => {
      ctx.fillText(line, w * 0.5, h * (isVertical ? 0.58 : 0.64) + idx * (isVertical ? 66 : 68));
    });

    ctx.fillStyle = '#C9D6F5';
    ctx.font = `400 ${isVertical ? 28 : 26}px ${serifFont}`;
    const signOff = data.authorName.trim()
      ? `${data.authorName.trim()} · 航向 2027`
      : '拉著兩隻紙鶴，繼續航向 2027';
    ctx.fillText(signOff, w * 0.5, h * (isVertical ? 0.8 : 0.86));
    ctx.restore();
    return;
  }

  // Question Planet Slide
  const q = slide.question!;
  const planetCenterX = isVertical ? w * 0.5 : w * 0.28;
  const planetCenterY = isVertical ? h * 0.42 : h * 0.57;
  const planetRadius = isVertical ? 142 : 158;

  // Draw the planet entering gently from right and drifting slightly left on exit
  const slideOffsetX =
    slideProgress < 0.18
      ? (1 - enterT) * 90
      : slideProgress > 0.85
        ? -(1 - exitT) * 90
        : 0;

  ctx.save();
  ctx.globalAlpha = contentAlpha;
  drawPlanet(ctx, planetCenterX + slideOffsetX, planetCenterY, planetRadius, q, globalTime);
  ctx.restore();

  // Little Prince & two paper cranes gliding smoothly across the sky!
  // On enter (0..0.22): flies in from left; mid (0.22..0.84): hovers gently above planet; exit (0.84..1): lifts right toward next planet
  let princeX: number;
  let princeY: number;
  const basePrinceX = isVertical ? w * 0.36 : w * 0.21;
  const basePrinceY = isVertical ? h * 0.21 : h * 0.27;

  if (slideProgress < 0.22) {
    const t = easeOutCubic(slideProgress / 0.22);
    princeX = basePrinceX - (1 - t) * (isVertical ? 260 : 320);
    princeY = basePrinceY + (1 - t) * 50;
  } else if (slideProgress > 0.84) {
    const t = easeInOutSine((slideProgress - 0.84) / 0.16);
    princeX = basePrinceX + t * (isVertical ? 320 : 380);
    princeY = basePrinceY - t * 90;
  } else {
    const midT = (slideProgress - 0.22) / 0.62;
    princeX = basePrinceX + midT * (isVertical ? 36 : 48);
    princeY = basePrinceY + Math.sin(midT * Math.PI * 2) * 10;
  }

  drawLittlePrinceWithCranes(ctx, princeX, princeY, isVertical ? 1.02 : 1.12, globalTime);

  // Typography block (Planet metadata, Question, Answer)
  ctx.save();
  ctx.globalAlpha = contentAlpha;

  const textX = isVertical ? w * 0.1 : w * 0.5;
  const maxTextWidth = isVertical ? w * 0.8 : w * 0.42;
  const topAnchorY = isVertical ? h * 0.59 : h * 0.27;
  ctx.textAlign = 'left';

  // Planet badge & number
  const numStr = String(q.id).padStart(2, '0');
  ctx.fillStyle = '#F4D58D';
  ctx.font = `500 ${isVertical ? 26 : 24}px ${sansFont}`;
  ctx.fillText(
    `${q.planetCode} · ${q.planetTitle}    |    ${numStr} / 40`,
    textX,
    topAnchorY
  );

  // Thin golden divider line
  ctx.strokeStyle = 'rgba(244, 213, 141, 0.38)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(textX, topAnchorY + 22);
  ctx.lineTo(textX + (isVertical ? 180 : 210), topAnchorY + 22);
  ctx.stroke();

  // Question text
  ctx.fillStyle = '#CFD9F5';
  ctx.font = `400 ${isVertical ? 34 : 32}px ${sansFont}`;
  const qLines = wrapText(ctx, q.question, maxTextWidth, 3);
  const qLineHeight = isVertical ? 50 : 48;
  qLines.forEach((line, i) => {
    ctx.fillText(line, textX, topAnchorY + 76 + i * qLineHeight);
  });

  // User's one-sentence answer
  const answerStartY = topAnchorY + 86 + qLines.length * qLineHeight + (isVertical ? 34 : 36);
  const displayAnswer =
    slide.answer && slide.answer.length > 0 ? slide.answer : '（這顆星球留給靜靜閃爍的星光）';

  ctx.fillStyle = slide.answer ? '#FFFBF0' : 'rgba(207, 217, 245, 0.48)';
  ctx.font = `600 ${isVertical ? 46 : 44}px ${serifFont}`;
  const aLines = wrapText(ctx, displayAnswer, maxTextWidth, 5);
  const aLineHeight = isVertical ? 70 : 68;
  aLines.forEach((line, i) => {
    ctx.fillText(line, textX, answerStartY + i * aLineHeight);
  });

  // Subtle bottom progress bar
  const barY = h - (isVertical ? 84 : 62);
  const barLeft = isVertical ? w * 0.1 : w * 0.08;
  const barWidth = isVertical ? w * 0.8 : w * 0.84;
  const overallProgress = (slide.questionOrder ?? 1) / Math.max(1, slide.totalQuestions);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.beginPath();
  ctx.roundRect(barLeft, barY, barWidth, 4, 2);
  ctx.fill();

  ctx.fillStyle = '#F4D58D';
  ctx.beginPath();
  ctx.roundRect(barLeft, barY, barWidth * overallProgress, 4, 2);
  ctx.fill();

  // Subtle footer signature
  ctx.fillStyle = 'rgba(212, 222, 247, 0.5)';
  ctx.font = `400 ${isVertical ? 20 : 18}px ${sansFont}`;
  ctx.textAlign = 'right';
  const footerLabel = data.authorName.trim()
    ? `${data.authorName.trim()} · Review 2026`
    : 'Review 2026 · 小王子的星際回顧';
  ctx.fillText(footerLabel, barLeft + barWidth, barY - 14);

  ctx.restore();
}
