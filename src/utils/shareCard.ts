/*
 * ============================================================================
 * FILE: src/utils/shareCard.ts — 1080x1920 Shareable Progress Card Generator
 * ============================================================================
 * In plain English:
 *   Draws a sleek vertical 1080x1920 (Instagram Story / Reel / Shorts ready)
 *   progress summary card directly in the browser using Canvas — no server
 *   needed. Shows Story 100% ring, Trophy count, completed regions, and your
 *   handle, ready to download or share with one tap.
 * ============================================================================
 */
import type { TrackerAnalytics } from './progress';

export interface ShareCardOptions {
  analytics: TrackerAnalytics;
  regionsSwept: number;
  totalRegions: number;
  handle?: string;
}

export async function generateShareCardBlob(opts: ShareCardOptions): Promise<Blob | null> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Dynamic Vice City sunset gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0a0718');
  bg.addColorStop(0.5, '#1a1033');
  bg.addColorStop(1, '#08202c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Ambient neon glows
  const g1 = ctx.createRadialGradient(880, 320, 40, 880, 320, 560);
  g1.addColorStop(0, 'rgba(255, 79, 154, 0.36)');
  g1.addColorStop(1, 'transparent');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, H);

  const g2 = ctx.createRadialGradient(200, 1560, 40, 200, 1560, 620);
  g2.addColorStop(0, 'rgba(45, 226, 220, 0.28)');
  g2.addColorStop(1, 'transparent');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, W, H);

  // Frosted glass main card
  const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  };
  roundRect(72, 160, W - 144, H - 320, 64);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Title
  ctx.fillStyle = '#fde047';
  ctx.font = '700 32px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GTA VI COMPLETION REPORT', W / 2, 290);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 84px system-ui, -apple-system, sans-serif';
  ctx.fillText('ROAD TO PLATINUM', W / 2, 392);

  // Central frosted progress ring (Story 100%)
  const cx = W / 2;
  const cy = 740;
  const R = 210;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 36;
  ctx.stroke();

  const pct = Math.max(0, Math.min(100, opts.analytics.story100WeightedPercent));
  const ringGrad = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
  ringGrad.addColorStop(0, '#ff4f9a');
  ringGrad.addColorStop(1, '#2de2dc');
  ctx.beginPath();
  ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + (pct / 100) * Math.PI * 2);
  ctx.strokeStyle = ringGrad;
  ctx.lineWidth = 36;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 108px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${pct.toFixed(1)}%`, cx, cy + 28);
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = '600 34px system-ui, -apple-system, sans-serif';
  ctx.fillText('STORY 100%', cx, cy + 84);

  // Two glass stat tiles
  const drawTile = (x: number, y: number, label: string, value: string, sub: string, color: string) => {
    roundRect(x, y, 420, 260, 42);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = '700 26px system-ui, -apple-system, sans-serif';
    ctx.fillText(label, x + 210, y + 66);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 78px system-ui, -apple-system, sans-serif';
    ctx.fillText(value, x + 210, y + 162);
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.font = '500 26px system-ui, -apple-system, sans-serif';
    ctx.fillText(sub, x + 210, y + 216);
  };

  drawTile(
    112,
    1060,
    'PS5 TROPHIES',
    `${opts.analytics.trophiesUnlocked}/${opts.analytics.trophiesTotal}`,
    opts.analytics.platinumUnlocked ? 'Platinum Earned!' : `${opts.analytics.nonPlatinumTotal - opts.analytics.nonPlatinumUnlocked} to Platinum`,
    '#2de2dc'
  );
  drawTile(
    548,
    1060,
    'CHECKLIST',
    `${opts.analytics.story100ItemsCompleted}/${opts.analytics.story100ItemsTotal}`,
    `${opts.regionsSwept}/${opts.totalRegions} counties swept`,
    '#ff7ab8'
  );

  // Footer
  const handle = opts.handle || '@nikunj.saraf.22';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '600 34px system-ui, -apple-system, sans-serif';
  ctx.fillText(handle, W / 2, 1500);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.font = '500 26px ui-monospace, monospace';
  ctx.fillText('gta-6-tracker.nikk22.workers.dev', W / 2, 1556);
  ctx.fillText(new Date().toLocaleDateString(), W / 2, 1612);

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
}

export async function shareOrDownloadProgressCard(opts: ShareCardOptions): Promise<'shared' | 'downloaded' | 'failed'> {
  const blob = await generateShareCardBlob(opts);
  if (!blob) return 'failed';
  const file = new File([blob], `gta-vi-progress-${new Date().toISOString().slice(0, 10)}.png`, { type: 'image/png' });
  if (typeof navigator !== 'undefined' && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'GTA VI Progress Report' });
      return 'shared';
    } catch {
      // User cancelled or share failed; fall back to download
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return 'downloaded';
}
