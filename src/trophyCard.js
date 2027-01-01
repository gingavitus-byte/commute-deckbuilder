// Phase 4: High-Res (1080x1350) Retro 1980s Saturday Morning Cartoon "Heir Trophy Card"
// Renders directly onto an offscreen HTML5 Canvas with Web Share API + PNG download fallback.

import { getHeirPortrait, HEIR_TRAITS } from './bloodline.js';
import { describeBrawlerLook } from './portrait.js';

const CARD_W = 1080;
const CARD_H = 1350;

const SIGNATURE_MOVES = [
  'Slap of Disrespect',
  "What's That Behind You?",
  'Trolley Charge',
  'Folding Chair',
  'Pre-Workout',
];

function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

export function getInheritedSignatureMove(hero) {
  const seed = hashStr(`${hero?.id || hero?.name || 'hero'}:${hero?.generation || 1}`);
  return SIGNATURE_MOVES[seed % SIGNATURE_MOVES.length];
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawRivet(ctx, cx, cy, r = 10) {
  const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
  grad.addColorStop(0, '#fff3c4');
  grad.addColorStop(0.55, '#c99b3b');
  grad.addColorStop(1, '#5e3d11');
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#130b1e';
  ctx.stroke();
}

function wrapTextLines(ctx, text, maxWidth, maxLines = 2) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];
  const lines = [];
  let current = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const test = `${current} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length >= maxLines - 1) {
        // Append remaining words onto the final line with ellipsis if needed
        const rest = [current, ...words.slice(i + 1)].join(' ');
        current = rest;
        break;
      }
    }
  }
  lines.push(current);

  if (lines.length > maxLines) {
    lines.length = maxLines;
  }

  // Ellipsize last line if still wider than maxWidth
  let last = lines[lines.length - 1];
  while (last.length > 3 && ctx.measureText(last).width > maxWidth) {
    last = `${last.slice(0, -2)}…`;
  }
  lines[lines.length - 1] = last;
  return lines;
}

function loadImageUrl(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawImageCover(ctx, img, x, y, w, h, focusY = 0.2) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) * focusY;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function getTopProvenanceStamp(world) {
  if (!world || !Array.isArray(world.wardrobe) || world.wardrobe.length === 0) {
    return 'No Overlord Trophy yet — prowling the streets for glory';
  }
  const equippedIds = Object.values(world.equippedSlots || {}).filter(Boolean);
  for (const id of equippedIds) {
    const match = world.wardrobe.find((item) => item.id === id);
    if (match) return match.provenanceStamp;
  }
  return world.wardrobe[0].provenanceStamp;
}

function getConqueredSuburbsCount(world) {
  if (!world || !world.territories) return 0;
  return Object.values(world.territories).filter((t) => (t.clears || 0) > 0).length;
}

export async function renderHeirTrophyCard({
  hero,
  world,
  status = 'active', // 'active' | 'fallen'
  slainBy = null,
}) {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // continue with fallback fonts
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');

  const isFallen = status === 'fallen';
  const equippedItems = world
    ? Object.values(world.equippedSlots || {})
      .map((id) => (world.wardrobe || []).find((w) => w.id === id))
      .filter(Boolean)
    : [];

  // 1. Deep 1980s Sunset Violet & Amber Horizon Card Backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, 0, CARD_H);
  bgGrad.addColorStop(0, '#1d1230');
  bgGrad.addColorStop(0.45, isFallen ? '#431a34' : '#4a2545');
  bgGrad.addColorStop(0.76, isFallen ? '#6b232a' : '#853c3e');
  bgGrad.addColorStop(1, '#241534');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Subtle 80s sunburst rays behind portrait
  ctx.save();
  ctx.translate(CARD_W / 2, 470);
  const rayCount = 18;
  for (let i = 0; i < rayCount; i += 1) {
    ctx.rotate((Math.PI * 2) / rayCount);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-42, -740);
    ctx.lineTo(42, -740);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0
      ? (isFallen ? 'rgba(201, 54, 54, 0.08)' : 'rgba(232, 139, 58, 0.09)')
      : 'rgba(62, 197, 232, 0.04)';
    ctx.fill();
  }
  ctx.restore();

  // Warm amber horizon glow
  const glow = ctx.createRadialGradient(CARD_W / 2, 540, 40, CARD_W / 2, 540, 520);
  glow.addColorStop(0, isFallen ? 'rgba(239, 87, 87, 0.34)' : 'rgba(232, 139, 58, 0.36)');
  glow.addColorStop(1, 'rgba(36, 25, 56, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // 2. Riveted Antique Bronze Outer Trading Card Border
  drawRoundedRect(ctx, 26, 26, CARD_W - 52, CARD_H - 52, 38);
  const frameGrad = ctx.createLinearGradient(0, 26, CARD_W, CARD_H - 26);
  frameGrad.addColorStop(0, '#f2cc72');
  frameGrad.addColorStop(0.28, '#c99b3b');
  frameGrad.addColorStop(0.55, '#8a5d1c');
  frameGrad.addColorStop(0.82, '#e6b850');
  frameGrad.addColorStop(1, '#9e6b20');
  ctx.lineWidth = 18;
  ctx.strokeStyle = frameGrad;
  ctx.stroke();

  // Outer & inner bold black ink cartoon outlines
  drawRoundedRect(ctx, 17, 17, CARD_W - 34, CARD_H - 34, 42);
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#130b1e';
  ctx.stroke();

  drawRoundedRect(ctx, 42, 42, CARD_W - 84, CARD_H - 84, 28);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#130b1e';
  ctx.stroke();

  // Four brass corner rivets
  drawRivet(ctx, 64, 64, 12);
  drawRivet(ctx, CARD_W - 64, 64, 12);
  drawRivet(ctx, 64, CARD_H - 64, 12);
  drawRivet(ctx, CARD_W - 64, CARD_H - 64, 12);

  // 3. Chiseled "FLEX OF THE BLOODLINE" Header Plaque + Generation Badge
  drawRoundedRect(ctx, 72, 68, CARD_W - 144, 114, 20);
  const headerGrad = ctx.createLinearGradient(0, 68, 0, 182);
  headerGrad.addColorStop(0, '#3e1e52');
  headerGrad.addColorStop(0.58, '#231136');
  headerGrad.addColorStop(1, '#160a24');
  ctx.fillStyle = headerGrad;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#c99b3b';
  ctx.stroke();

  // Chiseled gold title text
  ctx.save();
  ctx.font = '900 47px Cinzel, Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const titleGrad = ctx.createLinearGradient(0, 96, 0, 152);
  titleGrad.addColorStop(0, '#fff7d1');
  titleGrad.addColorStop(0.32, '#f8d474');
  titleGrad.addColorStop(0.62, '#d49f38');
  titleGrad.addColorStop(0.84, '#9a631b');
  titleGrad.addColorStop(1, '#f0c05a');
  ctx.shadowColor = '#130b1e';
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 5;
  ctx.shadowBlur = 0;
  ctx.fillStyle = titleGrad;
  ctx.fillText('FLEX OF THE BLOODLINE', 102, 126);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#130b1e';
  ctx.strokeText('FLEX OF THE BLOODLINE', 102, 126);
  ctx.restore();

  // Generation Shield Badge (right side of header plaque)
  const genBoxW = 168;
  const genBoxX = CARD_W - 92 - genBoxW;
  drawRoundedRect(ctx, genBoxX, 88, genBoxW, 74, 14);
  const genGrad = ctx.createLinearGradient(0, 88, 0, 162);
  genGrad.addColorStop(0, '#7be5ff');
  genGrad.addColorStop(0.55, '#3ec5e8');
  genGrad.addColorStop(1, '#167596');
  ctx.fillStyle = genGrad;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#130b1e';
  ctx.stroke();

  ctx.font = '900 32px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#130b1e';
  ctx.fillText(`GEN ${hero.generation || 1}`, genBoxX + genBoxW / 2, 126);

  // 4. Centerpiece Portrait Window (Clean Illustrated 80s Heir Portrait + Compact Wardrobe Badges)
  const portX = 110;
  const portY = 206;
  const portW = CARD_W - 220;
  const portH = 516;

  drawRoundedRect(ctx, portX, portY, portW, portH, 26);
  const portBg = ctx.createLinearGradient(0, portY, 0, portY + portH);
  portBg.addColorStop(0, '#2a1a47');
  portBg.addColorStop(0.58, '#532550');
  portBg.addColorStop(0.84, '#d97b38');
  portBg.addColorStop(1, '#26142c');
  ctx.fillStyle = portBg;
  ctx.fill();

  // Render crisp illustrated Heir portrait cleanly inside rounded clip (NO SVG head overlays!)
  const portraitImg = await loadImageUrl(getHeirPortrait(hero));
  if (portraitImg) {
    ctx.save();
    drawRoundedRect(ctx, portX, portY, portW, portH, 26);
    ctx.clip();
    drawImageCover(ctx, portraitImg, portX, portY, portW, portH, 0.16);
    // Subtle bottom vignette for badge & ribbon legibility
    const scrim = ctx.createLinearGradient(0, portY + portH * 0.62, 0, portY + portH);
    scrim.addColorStop(0, 'rgba(19, 11, 30, 0)');
    scrim.addColorStop(1, 'rgba(19, 11, 30, 0.72)');
    ctx.fillStyle = scrim;
    ctx.fillRect(portX, portY + portH * 0.62, portW, portH * 0.38);
    ctx.restore();
  }

  // Compact Wardrobe Trophy Badges along top-left of portrait window
  if (equippedItems.length > 0) {
    ctx.save();
    ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    let bx = portX + 20;
    const by = portY + 20;
    equippedItems.slice(0, 3).forEach((item) => {
      const label = `🏅 ${item.name}`;
      const textW = Math.min(260, ctx.measureText(label).width);
      const pillW = textW + 28;
      if (bx + pillW > portX + portW - 18) return;
      drawRoundedRect(ctx, bx, by, pillW, 38, 19);
      ctx.fillStyle = 'rgba(20, 11, 34, 0.86)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#f8d474';
      ctx.stroke();
      ctx.fillStyle = '#fff3c4';
      ctx.fillText(label, bx + 14, by + 20);
      bx += pillW + 10;
    });
    ctx.restore();
  }

  // Portrait bronze border + dark outline
  drawRoundedRect(ctx, portX, portY, portW, portH, 26);
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#c99b3b';
  ctx.stroke();
  drawRoundedRect(ctx, portX - 4, portY - 4, portW + 8, portH + 8, 30);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#130b1e';
  ctx.stroke();

  // 5. Status Stamp Ribbon ("ACTIVE CHAMPION" or "FALLEN IN BATTLE")
  const stampY = portY + portH - 36;
  const stampW = 540;
  const stampH = 66;
  const stampX = (CARD_W - stampW) / 2;

  ctx.save();
  drawRoundedRect(ctx, stampX, stampY, stampW, stampH, 14);
  const stampGrad = ctx.createLinearGradient(0, stampY, 0, stampY + stampH);
  if (isFallen) {
    stampGrad.addColorStop(0, '#ef5757');
    stampGrad.addColorStop(0.55, '#c93636');
    stampGrad.addColorStop(1, '#7f1b24');
  } else {
    stampGrad.addColorStop(0, '#f8d474');
    stampGrad.addColorStop(0.55, '#d49f38');
    stampGrad.addColorStop(1, '#8f5a16');
  }
  ctx.fillStyle = stampGrad;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#130b1e';
  ctx.stroke();

  ctx.font = '900 30px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isFallen ? '#fff6e4' : '#130b1e';
  ctx.fillText(
    isFallen ? '☠ FALLEN IN BATTLE ☠' : '★ ACTIVE CHAMPION ★',
    CARD_W / 2,
    stampY + stampH / 2 + 1
  );
  ctx.restore();

  // 6. Warm Aged Parchment Lore & Stats Plate
  const plateX = 72;
  const plateY = 768;
  const plateW = CARD_W - 144;
  const plateH = 426;

  drawRoundedRect(ctx, plateX, plateY, plateW, plateH, 24);
  const parchGrad = ctx.createLinearGradient(0, plateY, 0, plateY + plateH);
  parchGrad.addColorStop(0, '#f7ebd1');
  parchGrad.addColorStop(0.55, '#f0deb8');
  parchGrad.addColorStop(1, '#e1c693');
  ctx.fillStyle = parchGrad;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#c99b3b';
  ctx.stroke();
  drawRoundedRect(ctx, plateX - 3, plateY - 3, plateW + 6, plateH + 6, 27);
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#130b1e';
  ctx.stroke();

  // Heir Name & Class
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '900 48px Cinzel, Georgia, serif';
  ctx.fillStyle = '#1c1324';
  ctx.fillText(String(hero.name || 'Jónsson Heir').toUpperCase(), CARD_W / 2, plateY + 62);

  ctx.font = '700 23px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#6c4923';
  const lookSummary = hero.look ? describeBrawlerLook(hero.look) : 'Iron Anchor Gym Brawler';
  ctx.fillText(`${hero.className || 'Gym Rat'} · ${lookSummary}`, CARD_W / 2, plateY + 96);

  // Nemesis killer subtitle if Fallen
  let cursorY = plateY + 124;
  if (isFallen && slainBy) {
    drawRoundedRect(ctx, plateX + 34, cursorY - 6, plateW - 68, 42, 10);
    ctx.fillStyle = 'rgba(201, 54, 54, 0.14)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#c93636';
    ctx.stroke();
    ctx.font = '800 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#991b1b';
    const nemLines = wrapTextLines(ctx, `SLAIN BY: ${slainBy}`, plateW - 104, 1);
    ctx.fillText(nemLines[0], CARD_W / 2, cursorY + 22);
    cursorY += 54;
  } else {
    // Thin ornamental divider line
    ctx.beginPath();
    ctx.moveTo(plateX + 44, cursorY);
    ctx.lineTo(plateX + plateW - 44, cursorY);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(138, 93, 28, 0.45)';
    ctx.stroke();
    cursorY += 24;
  }

  // Two-column boxes: Funny Trait & Inherited Signature Move
  const colGap = 20;
  const colW = (plateW - 68 - colGap) / 2;
  const boxH = 112;
  const leftX = plateX + 34;
  const rightX = leftX + colW + colGap;

  // Left box: Funny Trait
  drawRoundedRect(ctx, leftX, cursorY, colW, boxH, 14);
  ctx.fillStyle = 'rgba(36, 25, 56, 0.08)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#b4832c';
  ctx.stroke();

  const primaryTraitId = Array.isArray(hero.traits) && hero.traits[0];
  const primaryTrait = HEIR_TRAITS[primaryTraitId] || { icon: '💪', name: 'Iron Chin', tagline: 'Born to flex.' };
  const secondTrait = Array.isArray(hero.traits) && hero.traits[1] ? HEIR_TRAITS[hero.traits[1]] : null;

  ctx.textAlign = 'left';
  ctx.font = '800 17px Cinzel, Georgia, serif';
  ctx.fillStyle = '#8b4e14';
  ctx.fillText('FUNNY TRAIT', leftX + 18, cursorY + 28);

  ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#1c1324';
  const traitTitle = secondTrait
    ? `${primaryTrait.icon} ${primaryTrait.name} +1`
    : `${primaryTrait.icon} ${primaryTrait.name}`;
  const traitTitleLines = wrapTextLines(ctx, traitTitle, colW - 36, 1);
  ctx.fillText(traitTitleLines[0], leftX + 18, cursorY + 60);

  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#58422b';
  const traitDescLines = wrapTextLines(ctx, primaryTrait.tagline, colW - 36, 2);
  ctx.fillText(traitDescLines[0], leftX + 18, cursorY + 86);
  if (traitDescLines[1]) {
    ctx.fillText(traitDescLines[1], leftX + 18, cursorY + 105);
  }

  // Right box: Inherited Signature Move
  drawRoundedRect(ctx, rightX, cursorY, colW, boxH, 14);
  ctx.fillStyle = 'rgba(201, 54, 54, 0.08)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#b83232';
  ctx.stroke();

  const sigMove = getInheritedSignatureMove(hero);
  ctx.font = '800 17px Cinzel, Georgia, serif';
  ctx.fillStyle = '#9b1c24';
  ctx.fillText('INHERITED SIGNATURE MOVE', rightX + 18, cursorY + 28);

  ctx.font = '900 25px Cinzel, Georgia, serif';
  ctx.fillStyle = '#1c1324';
  const sigLines = wrapTextLines(ctx, `★ ${sigMove}`, colW - 36, 2);
  ctx.fillText(sigLines[0], rightX + 18, cursorY + 64);
  if (sigLines[1]) {
    ctx.fillText(sigLines[1], rightX + 18, cursorY + 94);
  }

  // Provenance Stamp Plaque at bottom of parchment plate
  const provY = cursorY + boxH + 18;
  const provH = plateY + plateH - provY - 20;
  drawRoundedRect(ctx, leftX, provY, plateW - 68, provH, 14);
  ctx.fillStyle = '#241938';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#c99b3b';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = '800 16px Cinzel, Georgia, serif';
  ctx.fillStyle = '#f8d474';
  ctx.fillText('TOP PROVENANCE STAMP', CARD_W / 2, provY + 28);

  const stampText = getTopProvenanceStamp(world);
  ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#fff6e4';
  const provLines = wrapTextLines(ctx, stampText, plateW - 120, 2);
  provLines.forEach((line, idx) => {
    ctx.fillText(line, CARD_W / 2, provY + 60 + idx * 27);
  });

  // 7. Bottom Collector Footer Bar (Suburbs Conquered + Heirlooms + Wins)
  const footY = 1216;
  const footH = 74;
  drawRoundedRect(ctx, 72, footY, CARD_W - 144, footH, 16);
  ctx.fillStyle = 'rgba(18, 10, 31, 0.88)';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#c99b3b';
  ctx.stroke();

  const suburbsConquered = getConqueredSuburbsCount(world);
  const heirloomCount = (world?.wardrobe || []).length;
  const heroWins = hero.wins || 0;

  const stats = [
    { label: 'SUBURBS CONQUERED', value: String(suburbsConquered), color: '#7be5ff' },
    { label: 'HEIRLOOMS CLAIMED', value: String(heirloomCount), color: '#f8d474' },
    { label: 'BRAWLS WON', value: String(heroWins), color: '#ff9ad0' },
  ];

  const segW = (CARD_W - 144) / 3;
  stats.forEach((st, idx) => {
    const cx = 72 + segW * idx + segW / 2;
    if (idx > 0) {
      ctx.beginPath();
      ctx.moveTo(72 + segW * idx, footY + 14);
      ctx.lineTo(72 + segW * idx, footY + footH - 14);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(201, 155, 59, 0.35)';
      ctx.stroke();
    }
    ctx.textAlign = 'center';
    ctx.font = '800 14px Cinzel, Georgia, serif';
    ctx.fillStyle = '#dac8e0';
    ctx.fillText(st.label, cx, footY + 26);

    ctx.font = '900 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = st.color;
    ctx.fillText(st.value, cx, footY + 60);
  });

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  const safeName = String(hero.name || 'heir')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const filename = `flex-of-the-bloodline-gen-${hero.generation || 1}-${safeName}.png`;

  return {
    canvas,
    dataUrl,
    blob,
    filename,
    width: CARD_W,
    height: CARD_H,
  };
}

export function downloadTrophyCardPng(dataUrl, filename) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export async function shareOrDownloadTrophyCard({ blob, dataUrl, filename, hero, status }) {
  const title = `Flex of the Bloodline — ${hero.name} (Gen ${hero.generation || 1})`;
  const text = status === 'fallen'
    ? `${hero.name} (Gen ${hero.generation || 1}) fell in battle in Flex of the Bloodline!`
    : `Behold ${hero.name} (Gen ${hero.generation || 1}) in Flex of the Bloodline!`;

  if (blob && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const file = new File([blob], filename, { type: 'image/png' });
      const canShareFiles =
        typeof navigator.canShare === 'function' ? navigator.canShare({ files: [file] }) : false;
      if (canShareFiles) {
        await navigator.share({ files: [file], title, text });
        return { method: 'share', ok: true };
      }
    } catch (err) {
      if (err && err.name === 'AbortError') {
        return { method: 'cancelled', ok: false };
      }
      // Fall through to PNG download fallback
    }
  }

  downloadTrophyCardPng(dataUrl, filename);
  return { method: 'download', ok: true };
}
