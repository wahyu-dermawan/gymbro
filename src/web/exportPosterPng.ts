/**
 * Pure SVG + <canvas> 1080x1350 Shareable Blueprint Poster Card Exporter.
 * Serializes the live MIT react-body-highlighter Front & Back SVGs directly via XMLSerializer
 * with zero html2canvas bloat and zero hand-coded anatomical paths.
 */

import { GOAL_CARD_META, type BlueprintResult } from './blueprintLogic.ts';

const CARD_W = 1080;
const CARD_H = 1350;

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let cut = text;
  while (cut.length > 4 && ctx.measureText(`${cut}...`).width > maxWidth) {
    cut = cut.slice(0, -1);
  }
  return `${cut.trimEnd()}...`;
}

async function svgElementToImage(svgEl: SVGSVGElement): Promise<HTMLImageElement> {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  if (!clone.getAttribute('xmlns')) {
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  }

  // Ensure crisp white muscle borders match the live UI stage inside the standalone SVG blob
  const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  styleEl.textContent = 'polygon { stroke: #FFFFFF; stroke-width: 0.75; stroke-linejoin: round; }';
  clone.insertBefore(styleEl, clone.firstChild);

  const viewBox = clone.getAttribute('viewBox') ?? '0 0 100 200';
  const parts = viewBox.split(/[\s,]+/).map(Number);
  const vbW = parts[2] && parts[2] > 0 ? parts[2] : 100;
  const vbH = parts[3] && parts[3] > 0 ? parts[3] : 200;
  clone.setAttribute('width', String(Math.round(vbW * 4)));
  clone.setAttribute('height', String(Math.round(vbH * 4)));

  const xml = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

export async function downloadBlueprintPosterPng(
  blueprint: BlueprintResult,
  stageContainer: HTMLDivElement | null,
): Promise<void> {
  if (typeof document === 'undefined') return;
  await document.fonts?.ready;

  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize 2D canvas context.');

  const sans = '"Inter", system-ui, -apple-system, sans-serif';
  const mono = '"JetBrains Mono", ui-monospace, monospace';
  const goalMeta = GOAL_CARD_META.find((g) => g.id === blueprint.bodyGoal);

  // 1. Warm Archival Paper Canvas + Inner Hairline Frame
  ctx.fillStyle = '#F7F6F2';
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  drawRoundedRect(ctx, 24, 24, CARD_W - 48, CARD_H - 48, 22);
  ctx.strokeStyle = '#E4E2DC';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 2. Editorial Header
  const padX = 56;
  ctx.fillStyle = '#141413';
  ctx.font = `800 32px ${sans}`;
  ctx.fillText('GymBro', padX, 92);

  ctx.fillStyle = '#B4471A';
  ctx.beginPath();
  ctx.arc(padX + 140, 81, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#5F5D57';
  ctx.font = `600 13px ${mono}`;
  ctx.fillText('SWISS ATHLETIC BLUEPRINT', padX + 158, 86);

  // Top-right badge
  const pillText = 'BODY-GOAL BLUEPRINT';
  ctx.font = `700 13px ${mono}`;
  const pillW = ctx.measureText(pillText).width + 36;
  drawRoundedRect(ctx, CARD_W - padX - pillW, 60, pillW, 38, 19);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E4E2DC';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#141413';
  ctx.fillText(pillText, CARD_W - padX - pillW + 18, 84);

  // Divider
  ctx.strokeStyle = '#E4E2DC';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, 118);
  ctx.lineTo(CARD_W - padX, 118);
  ctx.stroke();

  // 3. Title & Category Pills
  ctx.fillStyle = '#B4471A';
  ctx.font = `700 14px ${mono}`;
  ctx.fillText('PERSONALIZED WEEKLY ROADMAP', padX, 158);

  ctx.fillStyle = '#141413';
  ctx.font = `800 44px ${sans}`;
  ctx.fillText(truncateText(ctx, `My ${blueprint.goalShortTitle} Blueprint`, 620), padX, 210);

  // Right pills: Equipment + Split
  const rightPills = [
    { text: blueprint.equipmentLabel, dot: '#141413' },
    { text: goalMeta?.splitLabel ?? '4 Days / Week', dot: '#B4471A' },
  ];
  let pillCursorX = CARD_W - padX;
  ctx.font = `600 14px ${mono}`;
  for (let i = rightPills.length - 1; i >= 0; i--) {
    const p = rightPills[i]!;
    const w = ctx.measureText(p.text).width + 44;
    pillCursorX -= w;
    drawRoundedRect(ctx, pillCursorX, 174, w, 40, 10);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#E4E2DC';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = p.dot;
    ctx.beginPath();
    ctx.arc(pillCursorX + 18, 194, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#141413';
    ctx.fillText(p.text, pillCursorX + 30, 199);
    pillCursorX -= 12;
  }

  // 4. White Center Stage — MIT Front + Back Muscle Map
  const stageY = 242;
  const stageH = 472;
  drawRoundedRect(ctx, padX, stageY, CARD_W - padX * 2, stageH, 20);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E4E2DC';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#5F5D57';
  ctx.font = `700 13px ${mono}`;
  ctx.fillText(`BUILD MATCH: ${blueprint.archetype.label.toUpperCase()}`, padX + 26, stageY + 36);

  const projTag = 'FRONT & BACK MUSCLE MAP';
  const projW = ctx.measureText(projTag).width + 24;
  drawRoundedRect(ctx, CARD_W - padX - 26 - projW, stageY + 18, projW, 28, 6);
  ctx.fillStyle = '#F7F6F2';
  ctx.fill();
  ctx.strokeStyle = '#E4E2DC';
  ctx.stroke();
  ctx.fillStyle = '#5F5D57';
  ctx.fillText(projTag, CARD_W - padX - 26 - projW + 12, stageY + 37);

  // Render serialized MIT react-body-highlighter SVGs directly onto canvas
  const svgs = stageContainer ? Array.from(stageContainer.querySelectorAll('svg')) : [];
  if (svgs[0] && svgs[1]) {
    try {
      const [frontImg, backImg] = await Promise.all([
        svgElementToImage(svgs[0]),
        svgElementToImage(svgs[1]),
      ]);
      const drawH = 310;
      const frontW = (frontImg.width / Math.max(frontImg.height, 1)) * drawH;
      const backW = (backImg.width / Math.max(backImg.height, 1)) * drawH;
      const centerX = CARD_W / 2;

      ctx.drawImage(frontImg, centerX - 74 - frontW, stageY + 64, frontW, drawH);
      ctx.drawImage(backImg, centerX + 74, stageY + 64, backW, drawH);

      // Center hairline divider
      ctx.strokeStyle = '#E4E2DC';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(centerX, stageY + 86);
      ctx.lineTo(centerX, stageY + 366);
      ctx.stroke();

      ctx.fillStyle = '#5F5D57';
      ctx.font = `700 12px ${mono}`;
      ctx.textAlign = 'center';
      ctx.fillText('ANTERIOR (FRONT)', centerX - 74 - frontW / 2, stageY + 398);
      ctx.fillText('POSTERIOR (BACK)', centerX + 74 + backW / 2, stageY + 398);
      ctx.textAlign = 'left';
    } catch {
      // Non-fatal fallback: keep card layout intact if browser blocks SVG data URI serialization
    }
  }

  // Stage legend pills
  const legendY = stageY + stageH - 54;
  ctx.strokeStyle = '#F2F1EC';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX + 24, legendY - 12);
  ctx.lineTo(CARD_W - padX - 24, legendY - 12);
  ctx.stroke();

  const primaryLegend = 'Primary Focus Muscles';
  const supportLegend = 'Supporting Muscles';
  ctx.font = `700 13px ${sans}`;
  const pLegW = ctx.measureText(primaryLegend).width + 46;
  const sLegW = ctx.measureText(supportLegend).width + 46;
  const totalLegW = pLegW + 18 + sLegW;
  const legStartX = (CARD_W - totalLegW) / 2;

  drawRoundedRect(ctx, legStartX, legendY, pLegW, 34, 17);
  ctx.fillStyle = 'rgba(180, 71, 26, 0.10)';
  ctx.fill();
  ctx.fillStyle = '#B4471A';
  ctx.beginPath();
  ctx.arc(legStartX + 18, legendY + 17, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillText(primaryLegend, legStartX + 32, legendY + 22);

  const sLegX = legStartX + pLegW + 18;
  drawRoundedRect(ctx, sLegX, legendY, sLegW, 34, 17);
  ctx.fillStyle = 'rgba(31, 79, 209, 0.10)';
  ctx.fill();
  ctx.fillStyle = '#1F4FD1';
  ctx.beginPath();
  ctx.arc(sLegX + 18, legendY + 17, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillText(supportLegend, sLegX + 32, legendY + 22);

  // 5. 4-Column Weekly Target Strip
  const stripY = stageY + stageH + 22;
  const stripGap = 16;
  const colW = (CARD_W - padX * 2 - stripGap * 3) / 4;
  const colH = 126;

  blueprint.weeklyTargets.slice(0, 4).forEach((item, idx) => {
    const x = padX + idx * (colW + stripGap);
    drawRoundedRect(ctx, x, stripY, colW, colH, 14);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#E4E2DC';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const accent = item.isPriority ? '#B4471A' : '#1F4FD1';
    ctx.fillStyle = '#5F5D57';
    ctx.font = `600 12px ${mono}`;
    ctx.fillText(`0${idx + 1} / ${item.isPriority ? 'TARGET' : 'SUPPORT'}`, x + 18, stripY + 28);

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(x + colW - 22, stripY + 24, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#141413';
    ctx.font = `600 15px ${sans}`;
    ctx.fillText(truncateText(ctx, item.label, colW - 36), x + 18, stripY + 56);

    ctx.font = `700 28px ${mono}`;
    ctx.fillText(`${item.targetSets}`, x + 18, stripY + 90);
    const numW = ctx.measureText(`${item.targetSets}`).width;
    ctx.fillStyle = '#5F5D57';
    ctx.font = `500 13px ${mono}`;
    ctx.fillText('sets/wk', x + 26 + numW, stripY + 90);

    // Progress bar preview
    drawRoundedRect(ctx, x + 18, stripY + 104, colW - 36, 7, 3.5);
    ctx.fillStyle = '#F2F1EC';
    ctx.fill();
    drawRoundedRect(ctx, x + 18, stripY + 104, ((colW - 36) * item.barPct) / 100, 7, 3.5);
    ctx.fillStyle = accent;
    ctx.fill();
  });

  // 6. Top 3 Moves for My Build + 20-Min Rescue Mode Note
  const movesY = stripY + colH + 22;
  const movesH = 330;
  drawRoundedRect(ctx, padX, movesY, CARD_W - padX * 2, movesH, 20);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E4E2DC';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#141413';
  ctx.font = `700 14px ${mono}`;
  ctx.fillText('TOP 3 MOVES FOR MY BUILD', padX + 26, movesY + 38);

  ctx.fillStyle = '#5F5D57';
  ctx.font = `600 12px ${mono}`;
  ctx.textAlign = 'right';
  ctx.fillText('GOAL MATCH', CARD_W - padX - 26, movesY + 38);
  ctx.textAlign = 'left';

  ctx.strokeStyle = '#F2F1EC';
  ctx.beginPath();
  ctx.moveTo(padX + 24, movesY + 54);
  ctx.lineTo(CARD_W - padX - 24, movesY + 54);
  ctx.stroke();

  blueprint.topMoves.forEach((move, idx) => {
    const rowY = movesY + 86 + idx * 72;
    ctx.fillStyle = '#5F5D57';
    ctx.font = `700 14px ${mono}`;
    ctx.fillText(`0${idx + 1}`, padX + 26, rowY);

    ctx.fillStyle = '#141413';
    ctx.font = `700 18px ${sans}`;
    ctx.fillText(truncateText(ctx, move.exercise.name, 700), padX + 66, rowY);

    ctx.fillStyle = '#5F5D57';
    ctx.font = `400 14px ${sans}`;
    ctx.fillText(truncateText(ctx, move.impact.insight, 730), padX + 66, rowY + 24);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#141413';
    ctx.font = `800 20px ${mono}`;
    ctx.fillText(`${move.impact.goalAlignmentScore}/100`, CARD_W - padX - 26, rowY + 6);
    ctx.textAlign = 'left';

    if (idx < 2) {
      ctx.strokeStyle = '#F2F1EC';
      ctx.beginPath();
      ctx.moveTo(padX + 24, rowY + 42);
      ctx.lineTo(CARD_W - padX - 24, rowY + 42);
      ctx.stroke();
    }
  });

  // Rescue Mode strip inside bottom of moves card
  const rescueY = movesY + movesH - 42;
  ctx.strokeStyle = '#F2F1EC';
  ctx.beginPath();
  ctx.moveTo(padX + 24, rescueY - 18);
  ctx.lineTo(CARD_W - padX - 24, rescueY - 18);
  ctx.stroke();

  ctx.fillStyle = '#2F7D4F';
  ctx.beginPath();
  ctx.arc(padX + 32, rescueY + 4, 4.5, 0, Math.PI * 2);
  ctx.fill();

  const rescueMoves = blueprint.rescuePlan.recommendedMovements
    .map((m) => m.exerciseName)
    .join(' · ');
  ctx.fillStyle = '#141413';
  ctx.font = `600 13px ${sans}`;
  ctx.fillText(
    truncateText(ctx, `20-Min Rescue Mode: ${rescueMoves}`, CARD_W - padX * 2 - 90),
    padX + 46,
    rescueY + 8,
  );

  // 7. Editorial Footer + Mandatory Non-Medical Micro-Disclaimer
  const footerY = CARD_H - 76;
  ctx.strokeStyle = '#E4E2DC';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, footerY - 22);
  ctx.lineTo(CARD_W - padX, footerY - 22);
  ctx.stroke();

  ctx.fillStyle = '#141413';
  ctx.font = `600 15px ${sans}`;
  ctx.fillText('Build your free 15-sec blueprint ->', padX, footerY + 2);

  ctx.fillStyle = '#B4471A';
  ctx.font = `700 15px ${mono}`;
  ctx.textAlign = 'right';
  ctx.fillText('gymbro.app/blueprint', CARD_W - padX, footerY + 2);

  ctx.fillStyle = '#5F5D57';
  ctx.font = `400 12px ${sans}`;
  ctx.textAlign = 'left';
  ctx.fillText(
    '2D biomechanical estimate for training optimization only. Not medical advice or a medical device.',
    padX,
    footerY + 28,
  );

  // Trigger clean PNG download via Blob
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png'),
  );
  if (!blob) throw new Error('Failed to encode Blueprint PNG.');

  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = `gymbro-${blueprint.bodyGoal}-blueprint.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(downloadUrl), 1500);
}
