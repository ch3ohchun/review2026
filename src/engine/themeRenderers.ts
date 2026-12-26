import type { AspectRatio, ReviewData, ThemeId } from '../types';
import {
  CAREER_BADGES,
  TAIWAN_STOPS,
  WORLD_DESTINATIONS,
} from '../data/themes';
import type { SlideItem } from './canvasRenderer';
import { getCanvasDimensions } from './canvasRenderer';

const SERIF = '"Noto Serif TC", "Songti TC", "PMingLiU", Georgia, serif';
const SANS = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutSine(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return -(Math.cos(Math.PI * c) - 1) / 2;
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
  for (const ch of Array.from(text)) {
    if (ch === '\n') {
      lines.push(current);
      current = '';
      if (lines.length >= maxLines) break;
      continue;
    }
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = ch;
      if (lines.length >= maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

function fadeEnvelope(progress: number): number {
  const enter = easeOutCubic(Math.min(1, progress / 0.16));
  const exit = progress > 0.86 ? 1 - easeInOutSine((progress - 0.86) / 0.14) : 1;
  return Math.max(0, Math.min(1, enter * exit));
}

// ============================================================
// 2. WORLD TRAVEL · 環遊世界登機證
// ============================================================
function renderWorldTravel(
  ctx: CanvasRenderingContext2D,
  slide: SlideItem,
  data: ReviewData,
  aspectRatio: AspectRatio,
  progress: number,
  time: number
): void {
  const { width: w, height: h } = getCanvasDimensions(aspectRatio);
  const isV = aspectRatio === '9:16';
  const alpha = fadeEnvelope(progress);

  // Vintage dark sepia cartography background
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#1D1814');
  bg.addColorStop(0.55, '#2A221B');
  bg.addColorStop(1, '#1A1410');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle map latitude / longitude grid
  ctx.save();
  ctx.strokeStyle = 'rgba(227, 198, 152, 0.08)';
  ctx.lineWidth = 1;
  const gridStep = isV ? 90 : 110;
  for (let x = 0; x < w; x += gridStep) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += gridStep) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Compass rose watermark
  const compX = isV ? w * 0.82 : w * 0.16;
  const compY = isV ? h * 0.16 : h * 0.78;
  ctx.save();
  ctx.translate(compX, compY);
  ctx.rotate(time * 0.05);
  ctx.strokeStyle = 'rgba(227, 198, 152, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 95, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -110);
    ctx.lineTo(10, -16);
    ctx.lineTo(-10, -16);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();

  // Animated curved flight arc + airplane
  const arcY = isV ? h * 0.2 : h * 0.22;
  const p0x = w * 0.12;
  const p2x = w * 0.88;
  const ctrlY = arcY - (isV ? 120 : 130);

  ctx.save();
  ctx.setLineDash([10, 10]);
  ctx.strokeStyle = 'rgba(235, 168, 102, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(p0x, arcY);
  ctx.quadraticCurveTo(w * 0.5, ctrlY, p2x, arcY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Plane along quadratic bezier
  const pt = Math.min(1, Math.max(0, progress));
  const inv = 1 - pt;
  const planeX = inv * inv * p0x + 2 * inv * pt * (w * 0.5) + pt * pt * p2x;
  const planeY = inv * inv * arcY + 2 * inv * pt * ctrlY + pt * pt * arcY;
  const dx = 2 * inv * (w * 0.5 - p0x) + 2 * pt * (p2x - w * 0.5);
  const dy = 2 * inv * (ctrlY - arcY) + 2 * pt * (arcY - ctrlY);
  const angle = Math.atan2(dy, dx);

  ctx.translate(planeX, planeY);
  ctx.rotate(angle);
  ctx.fillStyle = '#F7DFBA';
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(-10, -14);
  ctx.lineTo(-4, 0);
  ctx.lineTo(-10, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Boarding pass card
  ctx.save();
  ctx.globalAlpha = alpha;
  const cardW = isV ? w * 0.86 : w * 0.78;
  const cardH = isV ? h * 0.54 : h * 0.58;
  const cardX = (w - cardW) / 2;
  const cardY = isV ? h * 0.28 : h * 0.28;

  ctx.fillStyle = '#F5EBDC';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 40;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 24);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Top terracotta header strip of boarding pass
  ctx.fillStyle = '#B85C38';
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, isV ? 104 : 88, [24, 24, 0, 0]);
  ctx.fill();

  const qIdx = (slide.question?.id ?? 1) - 1;
  const dest = WORLD_DESTINATIONS[qIdx % WORLD_DESTINATIONS.length];

  ctx.fillStyle = '#FFF5E8';
  ctx.font = `700 ${isV ? 30 : 28}px ${SANS}`;
  ctx.textAlign = 'left';
  if (slide.kind === 'intro') {
    ctx.fillText('BOARDING PASS · 2026 WORLD TOUR', cardX + 44, cardY + (isV ? 64 : 56));
  } else if (slide.kind === 'outro') {
    ctx.fillText('ARRIVAL LOG · 2026 COMPLETE', cardX + 44, cardY + (isV ? 64 : 56));
  } else {
    ctx.fillText(
      `FLIGHT RV-2026  ·  STOP ${String(slide.question?.id ?? 1).padStart(2, '0')} / 40`,
      cardX + 44,
      cardY + (isV ? 64 : 56)
    );
  }

  ctx.textAlign = 'right';
  ctx.font = `600 ${isV ? 26 : 24}px monospace`;
  ctx.fillText(
    slide.kind === 'question' ? dest.coords : '25.0°N 121.5°E',
    cardX + cardW - 44,
    cardY + (isV ? 64 : 56)
  );

  // Body content
  const innerX = cardX + 48;
  const innerW = cardW - 96;
  ctx.textAlign = 'left';

  if (slide.kind === 'intro') {
    ctx.fillStyle = '#2B211A';
    ctx.font = `700 ${isV ? 68 : 74}px ${SERIF}`;
    ctx.fillText('2026 環遊世界回顧', innerX, cardY + (isV ? 260 : 230));

    ctx.fillStyle = '#7A5B44';
    ctx.font = `500 ${isV ? 34 : 32}px ${SERIF}`;
    const sub = data.authorName.trim()
      ? `PASSENGER: ${data.authorName.trim()} · ${slide.totalQuestions} 個世界城市`
      : `PASSENGER: TRAVELER · ${slide.totalQuestions} 個世界城市`;
    ctx.fillText(sub, innerX, cardY + (isV ? 340 : 300));

    ctx.fillStyle = '#B85C38';
    ctx.font = `600 ${isV ? 28 : 26}px monospace`;
    ctx.fillText('TPE  ✈  40 DESTINATIONS  ✈  2027', innerX, cardY + (isV ? 440 : 390));
  } else if (slide.kind === 'outro') {
    ctx.fillStyle = '#B85C38';
    ctx.font = `700 ${isV ? 32 : 30}px ${SANS}`;
    ctx.fillText('PASSPORT COMPLETED · 2026 歸航', innerX, cardY + (isV ? 210 : 190));

    ctx.fillStyle = '#2B211A';
    ctx.font = `700 ${isV ? 44 : 46}px ${SERIF}`;
    const q = slide.answer ? `「${slide.answer}」` : '「世界是一本書，今年我們又翻過了精彩的一章。」';
    wrapText(ctx, q, innerW, 4).forEach((line, i) => {
      ctx.fillText(line, innerX, cardY + (isV ? 300 : 270) + i * 68);
    });
  } else {
    const q = slide.question!;
    ctx.fillStyle = '#B85C38';
    ctx.font = `700 ${isV ? 46 : 42}px monospace`;
    ctx.fillText(`${dest.code} · ${dest.city}`, innerX, cardY + (isV ? 190 : 170));

    ctx.fillStyle = '#7A5B44';
    ctx.font = `600 ${isV ? 24 : 22}px ${SANS}`;
    ctx.fillText(dest.country, innerX, cardY + (isV ? 232 : 208));

    // Question
    ctx.fillStyle = '#594435';
    ctx.font = `500 ${isV ? 32 : 29}px ${SANS}`;
    const qLines = wrapText(ctx, q.question, innerW, 3);
    qLines.forEach((line, i) => {
      ctx.fillText(line, innerX, cardY + (isV ? 306 : 272) + i * 46);
    });

    // Answer
    const ansY = cardY + (isV ? 320 : 284) + qLines.length * 46 + 26;
    ctx.fillStyle = '#1E1611';
    ctx.font = `700 ${isV ? 42 : 40}px ${SERIF}`;
    const ansText = slide.answer || '（這段航程留給風景與海風）';
    wrapText(ctx, ansText, innerW, 5).forEach((line, i) => {
      ctx.fillText(line, innerX, ansY + i * 64);
    });
  }

  // Animated circular passport stamp
  const stampScale = 1 + (1 - easeOutCubic(Math.min(1, progress / 0.25))) * 0.45;
  ctx.save();
  ctx.translate(cardX + cardW - (isV ? 130 : 145), cardY + cardH - (isV ? 120 : 115));
  ctx.rotate(-0.22);
  ctx.scale(stampScale, stampScale);
  ctx.strokeStyle = 'rgba(184, 92, 56, 0.72)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 68, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(184, 92, 56, 0.8)';
  ctx.textAlign = 'center';
  ctx.font = `700 20px monospace`;
  ctx.fillText('2026', 0, -14);
  ctx.font = `700 24px monospace`;
  ctx.fillText(slide.kind === 'question' ? dest.code : 'TPE', 0, 14);
  ctx.font = `600 14px monospace`;
  ctx.fillText('VERIFIED', 0, 36);
  ctx.restore();

  ctx.restore();
}

// ============================================================
// 3. TAIWAN TOUR · 環島台灣鐵道明信片
// ============================================================
function renderTaiwanTour(
  ctx: CanvasRenderingContext2D,
  slide: SlideItem,
  data: ReviewData,
  aspectRatio: AspectRatio,
  progress: number,
  time: number
): void {
  const { width: w, height: h } = getCanvasDimensions(aspectRatio);
  const isV = aspectRatio === '9:16';
  const alpha = fadeEnvelope(progress);

  // Misty Formosan emerald mountain & warm sunset sky
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#142B27');
  bg.addColorStop(0.5, '#1F423B');
  bg.addColorStop(1, '#10221E');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Layered misty Central Mountain Range silhouettes at bottom
  ctx.save();
  ctx.fillStyle = 'rgba(56, 118, 102, 0.25)';
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 60) {
    const y = h * 0.84 - Math.sin(x * 0.004 + 0.5) * 65 - Math.cos(x * 0.009) * 30;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Animated coastal railway track & mini train
  const railY = h * (isV ? 0.9 : 0.91);
  ctx.strokeStyle = 'rgba(244, 224, 180, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, railY);
  ctx.lineTo(w, railY);
  ctx.stroke();

  const trainX = ((progress * 0.8 + 0.1) * w) % (w + 160) - 80;
  ctx.fillStyle = '#E8C47C';
  ctx.beginPath();
  ctx.roundRect(trainX, railY - 26, 84, 22, 6);
  ctx.roundRect(trainX - 66, railY - 24, 58, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#142B27';
  ctx.fillRect(trainX + 12, railY - 20, 14, 9);
  ctx.fillRect(trainX + 34, railY - 20, 14, 9);
  ctx.fillRect(trainX + 56, railY - 20, 14, 9);
  // Puff of steam
  const puff = (time * 24) % 28;
  ctx.fillStyle = `rgba(255, 248, 232, ${(1 - puff / 28) * 0.5})`;
  ctx.beginPath();
  ctx.arc(trainX + 74 - puff * 0.7, railY - 32 - puff, 6 + puff * 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Vintage Taiwan Postcard Card
  ctx.save();
  ctx.globalAlpha = alpha;
  const cardW = isV ? w * 0.86 : w * 0.76;
  const cardH = isV ? h * 0.62 : h * 0.66;
  const cardX = (w - cardW) / 2;
  const cardY = isV ? h * 0.16 : h * 0.15;

  ctx.fillStyle = '#F7F1E3';
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 35;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 20);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Inner double vintage border
  ctx.strokeStyle = '#387A68';
  ctx.lineWidth = 3;
  ctx.strokeRect(cardX + 18, cardY + 18, cardW - 36, cardH - 36);

  const qIdx = (slide.question?.id ?? 1) - 1;
  const stop = TAIWAN_STOPS[qIdx % TAIWAN_STOPS.length];

  const innerX = cardX + 54;
  const innerW = cardW - 108;
  ctx.textAlign = 'left';

  if (slide.kind === 'intro') {
    ctx.fillStyle = '#387A68';
    ctx.font = `700 ${isV ? 28 : 26}px ${SANS}`;
    ctx.fillText('TAIWAN RAILWAY · 2026 環島記憶列車', innerX, cardY + 110);

    ctx.fillStyle = '#19332D';
    ctx.font = `700 ${isV ? 68 : 76}px ${SERIF}`;
    ctx.fillText('2026 環島台灣回顧', innerX, cardY + 230);

    ctx.fillStyle = '#526B64';
    ctx.font = `500 ${isV ? 34 : 32}px ${SERIF}`;
    const sub = data.authorName.trim()
      ? `${data.authorName.trim()} 的 ${slide.totalQuestions} 站台灣風景明信片`
      : `沿著山海鐵道，走過 ${slide.totalQuestions} 個台灣日常站點`;
    ctx.fillText(sub, innerX, cardY + 310);
  } else if (slide.kind === 'outro') {
    ctx.fillStyle = '#387A68';
    ctx.font = `700 ${isV ? 28 : 26}px ${SANS}`;
    ctx.fillText('2026 環島終點站 · 平安歸來', innerX, cardY + 120);

    ctx.fillStyle = '#19332D';
    ctx.font = `700 ${isV ? 44 : 46}px ${SERIF}`;
    const q = slide.answer ? `「${slide.answer}」` : '「山海依舊溫柔，謝謝 2026 每一站遇見的風景。」';
    wrapText(ctx, q, innerW, 4).forEach((line, i) => {
      ctx.fillText(line, innerX, cardY + 230 + i * 68);
    });
  } else {
    const q = slide.question!;
    // Station Sign Pill
    ctx.fillStyle = '#2B6758';
    ctx.beginPath();
    ctx.roundRect(innerX, cardY + 58, isV ? 220 : 210, 46, 23);
    ctx.fill();
    ctx.fillStyle = '#F7F1E3';
    ctx.font = `600 22px ${SANS}`;
    ctx.fillText(`${stop.region} · 第 ${String(q.id).padStart(2, '0')} 站`, innerX + 24, cardY + 89);

    ctx.fillStyle = '#19332D';
    ctx.font = `700 ${isV ? 52 : 48}px ${SERIF}`;
    ctx.fillText(`${stop.county} · ${stop.spot}`, innerX, cardY + (isV ? 175 : 168));

    // Divider
    ctx.strokeStyle = 'rgba(43, 103, 88, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(innerX, cardY + (isV ? 206 : 196));
    ctx.lineTo(innerX + innerW, cardY + (isV ? 206 : 196));
    ctx.stroke();

    // Question
    ctx.fillStyle = '#4B635C';
    ctx.font = `500 ${isV ? 32 : 29}px ${SANS}`;
    const qLines = wrapText(ctx, q.question, innerW, 3);
    qLines.forEach((line, i) => {
      ctx.fillText(line, innerX, cardY + (isV ? 268 : 254) + i * 48);
    });

    // Answer
    const ansY = cardY + (isV ? 286 : 268) + qLines.length * 48 + 26;
    ctx.fillStyle = '#152622';
    ctx.font = `700 ${isV ? 42 : 40}px ${SERIF}`;
    wrapText(ctx, slide.answer || '（在這一站靜靜吹著台灣的晚風）', innerW, 5).forEach((line, i) => {
      ctx.fillText(line, innerX, ansY + i * 64);
    });
  }

  // Postage stamp in top-right corner
  ctx.save();
  const sx = cardX + cardW - 146;
  const sy = cardY + 52;
  ctx.fillStyle = '#D97B54';
  ctx.fillRect(sx, sy, 92, 108);
  ctx.strokeStyle = '#F7F1E3';
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 4;
  ctx.strokeRect(sx, sy, 92, 108);
  ctx.setLineDash([]);
  ctx.fillStyle = '#FFF8EE';
  ctx.textAlign = 'center';
  ctx.font = `700 22px ${SERIF}`;
  ctx.fillText('台灣', sx + 46, sy + 46);
  ctx.font = `700 18px monospace`;
  ctx.fillText('2026', sx + 46, sy + 78);
  ctx.restore();

  ctx.restore();
}

// ============================================================
// 4. PHOTO ALBUM · 拍立得時光相簿
// ============================================================
function renderPhotoAlbum(
  ctx: CanvasRenderingContext2D,
  slide: SlideItem,
  data: ReviewData,
  aspectRatio: AspectRatio,
  progress: number,
  time: number
): void {
  const { width: w, height: h } = getCanvasDimensions(aspectRatio);
  const isV = aspectRatio === '9:16';
  const alpha = fadeEnvelope(progress);

  // Warm linen rose-taupe album backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#2C2125');
  bg.addColorStop(0.5, '#3E2E33');
  bg.addColorStop(1, '#261C20');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft warm bokeh orbs
  for (let i = 0; i < 8; i++) {
    const bx = ((i * 257 + time * 14) % (w + 160)) - 80;
    const by = ((i * 193) % h) + Math.sin(time + i) * 18;
    const rad = 50 + (i % 3) * 35;
    const g = ctx.createRadialGradient(bx, by, 0, bx, by, rad);
    g.addColorStop(0, 'rgba(245, 200, 195, 0.14)');
    g.addColorStop(1, 'rgba(245, 200, 195, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tilted Polaroid page card
  ctx.save();
  ctx.globalAlpha = alpha;
  const tilt = (slide.index % 2 === 0 ? -1 : 1) * 0.022;
  ctx.translate(w / 2, h / 2);
  ctx.rotate(tilt);

  const cardW = isV ? w * 0.84 : w * 0.72;
  const cardH = isV ? h * 0.72 : h * 0.76;

  // Paper shadow & Polaroid body
  ctx.fillStyle = '#FDFBF7';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 45;
  ctx.beginPath();
  ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Translucent Washi Tape at top center
  ctx.save();
  ctx.rotate(-0.04);
  ctx.fillStyle = 'rgba(227, 150, 149, 0.58)';
  ctx.fillRect(-105, -cardH / 2 - 22, 210, 44);
  ctx.restore();

  // Inner "Photo" warm atmospheric frame
  const photoPad = isV ? 42 : 48;
  const photoW = cardW - photoPad * 2;
  const photoH = isV ? cardH * 0.34 : cardH * 0.36;
  const photoX = -photoW / 2;
  const photoY = -cardH / 2 + photoPad + 12;

  const pal = slide.question?.palette;
  const photoGrad = ctx.createLinearGradient(photoX, photoY, photoX + photoW, photoY + photoH);
  photoGrad.addColorStop(0, pal?.shadow ?? '#6B4A54');
  photoGrad.addColorStop(0.55, pal?.base ?? '#C98A92');
  photoGrad.addColorStop(1, pal?.highlight ?? '#F7DBD8');
  ctx.fillStyle = photoGrad;
  ctx.fillRect(photoX, photoY, photoW, photoH);

  // Soft sun/moon & twinkling hearts inside photo
  ctx.fillStyle = 'rgba(255, 250, 240, 0.82)';
  ctx.beginPath();
  ctx.arc(photoX + photoW * 0.78, photoY + photoH * 0.36, isV ? 44 : 48, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFF9F4';
  ctx.textAlign = 'left';
  ctx.font = `600 ${isV ? 28 : 26}px ${SERIF}`;
  const pageTag =
    slide.kind === 'intro'
      ? '2026 · 時光相簿封面'
      : slide.kind === 'outro'
        ? '2026 · 最後一頁'
        : `PAGE ${String(slide.question?.id ?? 1).padStart(2, '0')} / 40 · ${slide.question?.category ?? ''}`;
  ctx.fillText(pageTag, photoX + 28, photoY + photoH - 28);

  // Handwritten-feel caption area below the photo
  const textX = photoX + 8;
  const textY = photoY + photoH + (isV ? 74 : 68);

  if (slide.kind === 'intro') {
    ctx.fillStyle = '#332428';
    ctx.font = `700 ${isV ? 60 : 62}px ${SERIF}`;
    ctx.fillText('2026 時光相簿', textX, textY + 30);

    ctx.fillStyle = '#7D5C64';
    ctx.font = `400 ${isV ? 32 : 30}px ${SERIF}`;
    const sub = data.authorName.trim()
      ? `獻給珍貴的你 · ${data.authorName.trim()} 的 ${slide.totalQuestions} 頁回憶`
      : `翻開 ${slide.totalQuestions} 頁，收藏 2026 的溫柔瞬間`;
    ctx.fillText(sub, textX, textY + 108);
  } else if (slide.kind === 'outro') {
    ctx.fillStyle = '#B86B72';
    ctx.font = `600 ${isV ? 28 : 26}px ${SANS}`;
    ctx.fillText('TO BE CONTINUED IN 2027 ♡', textX, textY);

    ctx.fillStyle = '#332428';
    ctx.font = `700 ${isV ? 42 : 40}px ${SERIF}`;
    const q = slide.answer ? `「${slide.answer}」` : '「謝謝今年陪我一起走過每一頁時光的你。」';
    wrapText(ctx, q, photoW - 16, 4).forEach((line, i) => {
      ctx.fillText(line, textX, textY + 72 + i * 64);
    });
  } else {
    const q = slide.question!;
    ctx.fillStyle = '#8C6870';
    ctx.font = `500 ${isV ? 30 : 28}px ${SANS}`;
    const qLines = wrapText(ctx, q.question, photoW - 16, 3);
    qLines.forEach((line, i) => {
      ctx.fillText(line, textX, textY + i * 44);
    });

    const ansY = textY + qLines.length * 44 + 34;
    ctx.fillStyle = '#2B1D21';
    ctx.font = `700 ${isV ? 42 : 38}px ${SERIF}`;
    wrapText(ctx, slide.answer || '（留白的一頁，交給微笑回憶）', photoW - 16, 5).forEach(
      (line, i) => {
        ctx.fillText(line, textX, ansY + i * 62);
      }
    );
  }

  ctx.restore();
}

// ============================================================
// 5. MUSIC PLAYLIST · 2026 年度原聲帶播放清單
// ============================================================
function renderMusicPlaylist(
  ctx: CanvasRenderingContext2D,
  slide: SlideItem,
  data: ReviewData,
  aspectRatio: AspectRatio,
  progress: number,
  time: number
): void {
  const { width: w, height: h } = getCanvasDimensions(aspectRatio);
  const isV = aspectRatio === '9:16';
  const alpha = fadeEnvelope(progress);

  const pal = slide.question?.palette;
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#091117');
  bg.addColorStop(0.55, '#11222C');
  bg.addColorStop(1, '#090D16');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Ambient neon glow behind vinyl
  const glowX = isV ? w * 0.5 : w * 0.28;
  const glowY = isV ? h * 0.3 : h * 0.5;
  const glow = ctx.createRadialGradient(glowX, glowY, 20, glowX, glowY, isV ? 340 : 380);
  glow.addColorStop(0, pal?.glow ?? 'rgba(74, 222, 128, 0.35)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Spinning Vinyl Record
  ctx.save();
  ctx.globalAlpha = alpha;
  const vinylR = isV ? 185 : 215;
  ctx.translate(glowX, glowY);
  ctx.rotate(time * 0.9);

  // Vinyl disc
  ctx.fillStyle = '#12151C';
  ctx.beginPath();
  ctx.arc(0, 0, vinylR, 0, Math.PI * 2);
  ctx.fill();

  // Grooves
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 2;
  for (let r = vinylR * 0.48; r < vinylR * 0.94; r += 16) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Center colored label
  ctx.fillStyle = pal?.base ?? '#4ADE80';
  ctx.beginPath();
  ctx.arc(0, 0, vinylR * 0.36, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#091117';
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Right / Bottom Music Player Lyrics HUD
  ctx.save();
  ctx.globalAlpha = alpha;
  const textX = isV ? w * 0.1 : w * 0.5;
  const maxW = isV ? w * 0.8 : w * 0.43;
  const topY = isV ? h * 0.52 : h * 0.25;
  ctx.textAlign = 'left';

  // Animated Equalizer Bars
  const eqY = topY - 46;
  for (let i = 0; i < 14; i++) {
    const barH = 10 + Math.abs(Math.sin(time * 5.2 + i * 0.65)) * 28;
    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.roundRect(textX + i * 14, eqY + (38 - barH), 8, barH, 4);
    ctx.fill();
  }

  ctx.fillStyle = '#4ADE80';
  ctx.font = `700 ${isV ? 24 : 22}px monospace`;
  const trackLabel =
    slide.kind === 'intro'
      ? 'NOW PLAYING · 2026 SOUNDTRACK'
      : slide.kind === 'outro'
        ? 'ALBUM FINALE · ENCORE TRACK'
        : `TRACK ${String(slide.question?.id ?? 1).padStart(2, '0')} / 40  ·  ${slide.question?.planetTitle ?? ''}`;
  ctx.fillText(trackLabel, textX, topY + 26);

  if (slide.kind === 'intro') {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${isV ? 66 : 72}px ${SANS}`;
    ctx.fillText('2026 年度原聲帶', textX, topY + 124);

    ctx.fillStyle = '#A7C4BC';
    ctx.font = `400 ${isV ? 32 : 30}px ${SANS}`;
    const artist = data.authorName.trim() || 'My 2026 Mixtape';
    ctx.fillText(`${artist} · ${slide.totalQuestions} 首年度單曲`, textX, topY + 190);
  } else if (slide.kind === 'outro') {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${isV ? 44 : 46}px ${SANS}`;
    const q = slide.answer ? `「${slide.answer}」` : '「按下單曲循環，迎接下一張 2027 專輯。」';
    wrapText(ctx, q, maxW, 4).forEach((line, i) => {
      ctx.fillText(line, textX, topY + 110 + i * 66);
    });
  } else {
    const q = slide.question!;
    ctx.fillStyle = '#9BB8C7';
    ctx.font = `500 ${isV ? 32 : 30}px ${SANS}`;
    const qLines = wrapText(ctx, q.question, maxW, 3);
    qLines.forEach((line, i) => {
      ctx.fillText(line, textX, topY + 86 + i * 48);
    });

    const ansY = topY + 104 + qLines.length * 48 + 20;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${isV ? 46 : 44}px ${SANS}`;
    wrapText(ctx, slide.answer || '（這首歌只有純音樂與心跳聲）', maxW, 5).forEach((line, i) => {
      ctx.fillText(line, textX, ansY + i * 68);
    });
  }

  // Music Player Scrub Bar
  const barY = h - (isV ? 120 : 95);
  const barX = textX;
  const barW = maxW;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, 8, 4);
  ctx.fill();

  const playedW = barW * Math.max(0.05, progress);
  ctx.fillStyle = '#4ADE80';
  ctx.beginPath();
  ctx.roundRect(barX, barY, playedW, 8, 4);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(barX + playedW, barY + 4, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = `500 20px monospace`;
  ctx.fillText('01:26', barX, barY + 38);
  ctx.textAlign = 'right';
  ctx.fillText('03:40', barX + barW, barY + 38);

  ctx.restore();
}

// ============================================================
// 6. LINKEDIN CAREER · 職場年報履歷里程碑
// ============================================================
function renderLinkedinCareer(
  ctx: CanvasRenderingContext2D,
  slide: SlideItem,
  data: ReviewData,
  aspectRatio: AspectRatio,
  progress: number,
  _time: number
): void {
  const { width: w, height: h } = getCanvasDimensions(aspectRatio);
  const isV = aspectRatio === '9:16';
  const alpha = fadeEnvelope(progress);

  // Executive deep slate-navy canvas
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#091526');
  bg.addColorStop(1, '#102442');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle geometric accent lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.08, 0);
  ctx.lineTo(w * 0.08, h);
  ctx.stroke();

  // Main Executive Card
  ctx.save();
  ctx.globalAlpha = alpha;
  const cardW = isV ? w * 0.86 : w * 0.8;
  const cardH = isV ? h * 0.68 : h * 0.72;
  const cardX = (w - cardW) / 2;
  const cardY = (h - cardH) / 2;

  ctx.fillStyle = '#F8FAFC';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 45;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 20);
  ctx.fill();
  ctx.shadowBlur = 0;

  // LinkedIn-inspired blue top banner
  ctx.fillStyle = '#0A66C2';
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, isV ? 96 : 84, [20, 20, 0, 0]);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'left';
  ctx.font = `700 ${isV ? 28 : 26}px ${SANS}`;
  const authorLabel = data.authorName.trim() || 'Professional Profile';
  ctx.fillText(`${authorLabel}  ·  2026 Annual Career & Growth Log`, cardX + 44, cardY + (isV ? 58 : 52));

  // Left Timeline Rail inside card
  const railX = cardX + (isV ? 56 : 74);
  const railTop = cardY + (isV ? 150 : 140);
  const railBottom = cardY + cardH - 64;

  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(railX, railTop);
  ctx.lineTo(railX, railBottom);
  ctx.stroke();

  // Glowing active milestone node
  ctx.fillStyle = '#0A66C2';
  ctx.beginPath();
  ctx.arc(railX, railTop + 28, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(railX, railTop + 28, 6, 0, Math.PI * 2);
  ctx.fill();

  const textX = railX + (isV ? 42 : 52);
  const maxW = cardX + cardW - textX - 48;

  if (slide.kind === 'intro') {
    ctx.fillStyle = '#0A66C2';
    ctx.font = `700 ${isV ? 24 : 22}px monospace`;
    ctx.fillText('EXPERIENCE & RETROSPECTIVE · 2026', textX, railTop + 36);

    ctx.fillStyle = '#0F172A';
    ctx.font = `700 ${isV ? 64 : 68}px ${SANS}`;
    ctx.fillText('2026 年度職場履歷回顧', textX, railTop + 140);

    ctx.fillStyle = '#475569';
    ctx.font = `400 ${isV ? 32 : 30}px ${SANS}`;
    ctx.fillText(
      `精選 ${slide.totalQuestions} 項年度關鍵里程碑、挑戰復盤與成長學習`,
      textX,
      railTop + 216
    );
  } else if (slide.kind === 'outro') {
    ctx.fillStyle = '#0A66C2';
    ctx.font = `700 ${isV ? 26 : 24}px monospace`;
    ctx.fillText('NEXT CHAPTER · OPEN TO 2027', textX, railTop + 36);

    ctx.fillStyle = '#0F172A';
    ctx.font = `700 ${isV ? 44 : 44}px ${SANS}`;
    const q = slide.answer ? `「${slide.answer}」` : '「感謝 2026 每一位夥伴與挑戰，2027 繼續精進前行。」';
    wrapText(ctx, q, maxW, 4).forEach((line, i) => {
      ctx.fillText(line, textX, railTop + 130 + i * 66);
    });
  } else {
    const q = slide.question!;
    const badge = CAREER_BADGES[(q.id - 1) % CAREER_BADGES.length];

    // Skill / Milestone Pill
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.roundRect(textX, railTop + 4, isV ? 310 : 290, 44, 22);
    ctx.fill();
    ctx.fillStyle = '#0369A1';
    ctx.font = `700 20px monospace`;
    ctx.fillText(`${badge}  #${String(q.id).padStart(2, '0')}`, textX + 20, railTop + 33);

    // Question as Milestone Role/Topic
    ctx.fillStyle = '#475569';
    ctx.font = `600 ${isV ? 32 : 30}px ${SANS}`;
    const qLines = wrapText(ctx, q.question, maxW, 3);
    qLines.forEach((line, i) => {
      ctx.fillText(line, textX, railTop + 104 + i * 48);
    });

    // Answer as Resume Bullet Highlight
    const ansY = railTop + 122 + qLines.length * 48 + 24;
    ctx.fillStyle = '#0F172A';
    ctx.font = `700 ${isV ? 44 : 42}px ${SANS}`;
    wrapText(ctx, slide.answer || '（持續累積與迭代中的里程碑）', maxW, 5).forEach((line, i) => {
      ctx.fillText(line, textX, ansY + i * 66);
    });
  }

  // Footer progress pill inside card
  ctx.fillStyle = '#64748B';
  ctx.font = `500 20px monospace`;
  ctx.textAlign = 'right';
  ctx.fillText(
    `MILESTONE ${slide.index + 1} / ${slide.totalQuestions + 2}  ·  REVIEW2026`,
    cardX + cardW - 44,
    cardY + cardH - 32
  );

  ctx.restore();
}

export function renderNonPrinceTheme(
  theme: Exclude<ThemeId, 'little-prince'>,
  ctx: CanvasRenderingContext2D,
  slide: SlideItem,
  data: ReviewData,
  aspectRatio: AspectRatio,
  progress: number,
  globalTime: number
): void {
  switch (theme) {
    case 'world-travel':
      renderWorldTravel(ctx, slide, data, aspectRatio, progress, globalTime);
      break;
    case 'taiwan-tour':
      renderTaiwanTour(ctx, slide, data, aspectRatio, progress, globalTime);
      break;
    case 'photo-album':
      renderPhotoAlbum(ctx, slide, data, aspectRatio, progress, globalTime);
      break;
    case 'music-playlist':
      renderMusicPlaylist(ctx, slide, data, aspectRatio, progress, globalTime);
      break;
    case 'linkedin-career':
      renderLinkedinCareer(ctx, slide, data, aspectRatio, progress, globalTime);
      break;
  }
}
