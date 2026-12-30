import type { AffirmationCard, DreamItem, ThemeId } from '../types/app';
import { DREAM_CARD_PALETTES } from '../data/initialData';

const THEME_EXPORT_PALETTE: Record<
  ThemeId,
  { bg: string; card: string; text: string; muted: string; accent: string; border: string }
> = {
  feminine: {
    bg: '#FAF3EE',
    card: '#FFFBF7',
    text: '#3B282A',
    muted: '#7B5D60',
    accent: '#B86F7A',
    border: '#E5CFD1',
  },
  cute: {
    bg: '#FFF9DF',
    card: '#FFFFFF',
    text: '#3A2E4D',
    muted: '#6C5D85',
    accent: '#8F6CD8',
    border: '#E2D5FF',
  },
  elegant: {
    bg: '#F6F6F2',
    card: '#FFFFFF',
    text: '#1F2621',
    muted: '#58635A',
    accent: '#556B5B',
    border: '#D5DDD6',
  },
  luxury: {
    bg: '#100B14',
    card: '#1E1424',
    text: '#F6EFE6',
    muted: '#C2B1C7',
    accent: '#D4AF6A',
    border: '#665230',
  },
  pastel: {
    bg: '#EEF6FC',
    card: '#FFFFFF',
    text: '#274056',
    muted: '#567089',
    accent: '#5C98BF',
    border: '#CEE4F3',
  },
};

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(/\s+/);
  let line = '';
  const lines: string[] = [];
  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = testLine;
    }
  }
  if (line) lines.push(line);

  const totalHeight = lines.length * lineHeight;
  let currentY = y - totalHeight / 2 + lineHeight * 0.78;
  for (const l of lines) {
    ctx.fillText(l, x, currentY);
    currentY += lineHeight;
  }
}

function triggerDownload(canvas: HTMLCanvasElement, filename: string) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function downloadBloomCardImage(card: AffirmationCard, theme: ThemeId, kindThing?: string) {
  const p = THEME_EXPORT_PALETTE[theme];
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);

  // Outer frame
  ctx.fillStyle = p.card;
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(72, 72, W - 144, H - 144, 36);
  ctx.fill();
  ctx.stroke();

  // Inner delicate accent border
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.roundRect(108, 108, W - 216, H - 216, 26);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.textAlign = 'center';
  ctx.fillStyle = p.accent;
  ctx.font = '600 28px Georgia, serif';
  ctx.fillText(`BLOOM TODAY  ·  ${card.pillar.toUpperCase()}`, W / 2, 230);

  // Ornament line
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 90, 278);
  ctx.lineTo(W / 2 + 90, 278);
  ctx.stroke();

  // Affirmation quote
  ctx.fillStyle = p.text;
  ctx.font = 'italic 58px Georgia, serif';
  wrapText(ctx, `“${card.text}”`, W / 2, 620, 760, 82);

  if (kindThing && kindThing.trim()) {
    ctx.fillStyle = p.muted;
    ctx.font = '500 26px sans-serif';
    ctx.fillText('ONE KIND THING FOR MYSELF TODAY', W / 2, 950);
    ctx.fillStyle = p.text;
    ctx.font = 'italic 32px Georgia, serif';
    wrapText(ctx, kindThing.trim(), W / 2, 1030, 740, 46);
  }

  ctx.fillStyle = p.muted;
  ctx.font = '500 24px sans-serif';
  ctx.fillText('Design Your 2027 · Dream it. Plan it. Live it.', W / 2, H - 155);

  triggerDownload(canvas, `bloom-today-card-${card.id}.png`);
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function downloadDreamboardImage(
  items: DreamItem[],
  nickname: string,
  theme: ThemeId,
) {
  const p = THEME_EXPORT_PALETTE[theme];
  const sorted = [...items].sort((a, b) => a.order - b.order);
  const cols = 4;
  const rows = Math.max(1, Math.ceil(sorted.length / cols));
  const tileW = 340;
  const tileH = 260;
  const gap = 24;
  const pad = 64;
  const headerH = 150;
  const footerH = 74;

  const W = pad * 2 + cols * tileW + (cols - 1) * gap;
  const H = headerH + rows * tileH + (rows - 1) * gap + footerH;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center';
  ctx.fillStyle = p.text;
  ctx.font = '600 54px Georgia, serif';
  ctx.fillText(`${nickname}'s 2027 Dreamboard`, W / 2, 82);
  ctx.fillStyle = p.muted;
  ctx.font = '400 22px sans-serif';
  ctx.fillText('Dream it. Plan it. Live it.', W / 2, 120);

  const loaded = await Promise.all(
    sorted.map((item) => (item.imageUrl ? loadImage(item.imageUrl) : Promise.resolve(null))),
  );

  for (let i = 0; i < sorted.length; i++) {
    const item = sorted[i];
    const img = loaded[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = pad + col * (tileW + gap);
    const y = headerH + row * (tileH + gap);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, tileW, tileH, 16);
    ctx.clip();

    if (img) {
      const ratio = Math.max(tileW / img.width, tileH / img.height);
      const dw = img.width * ratio;
      const dh = img.height * ratio;
      ctx.drawImage(img, x + (tileW - dw) / 2, y + (tileH - dh) / 2, dw, dh);

      const scrim = ctx.createLinearGradient(0, y + tileH * 0.45, 0, y + tileH);
      scrim.addColorStop(0, 'rgba(0,0,0,0)');
      scrim.addColorStop(1, 'rgba(0,0,0,0.72)');
      ctx.fillStyle = scrim;
      ctx.fillRect(x, y, tileW, tileH);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 18px Georgia, serif';
      ctx.fillText(item.title, x + 16, y + tileH - 36);
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.font = '400 13px sans-serif';
      ctx.fillText(item.category, x + 16, y + tileH - 16);
    } else {
      const pal = DREAM_CARD_PALETTES[item.paletteIndex % DREAM_CARD_PALETTES.length];
      ctx.fillStyle = pal.bg;
      ctx.fillRect(x, y, tileW, tileH);
      ctx.textAlign = 'center';
      ctx.fillStyle = pal.accent;
      ctx.font = '600 13px sans-serif';
      ctx.fillText(item.category.toUpperCase(), x + tileW / 2, y + 66);
      ctx.fillStyle = pal.fg;
      ctx.font = '600 24px Georgia, serif';
      wrapText(ctx, item.title, x + tileW / 2, y + 130, tileW - 44, 30);
      ctx.globalAlpha = 0.78;
      ctx.font = '400 14px sans-serif';
      wrapText(ctx, item.caption, x + tileW / 2, y + 206, tileW - 52, 19);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = p.muted;
  ctx.font = '400 18px sans-serif';
  ctx.fillText('© 2027 by azizuziza', W / 2, H - 30);

  triggerDownload(canvas, 'design-your-2027-dreamboard.png');
}
