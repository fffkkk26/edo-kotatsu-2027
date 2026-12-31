import postcardHeroUrl from '../assets/art/postcard_illustration.webp';
import {
  getLetterSalutation,
  getLetterSignature,
  NEW_YEAR_CONFIG,
  OmikujiFortune,
} from '../config/newYearConfig';

function wrapCjkText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const lines: string[] = [];
  let current = '';
  const noStartPunct = new Set(['，', '。', '！', '？', '、', '；', '：', '”', '）', '」', '～']);

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      if (noStartPunct.has(ch)) {
        lines.push(test);
        current = '';
      } else {
        lines.push(current);
        current = ch;
      }
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPlumFlower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  petalR: number,
  petalColor = '#F2B8B5',
  coreColor = '#D95843'
) {
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const a = (i * 72 * Math.PI) / 180;
    const px = cx + Math.cos(a) * (petalR * 1.15);
    const py = cy + Math.sin(a) * (petalR * 1.15);
    ctx.beginPath();
    ctx.arc(px, py, petalR, 0, Math.PI * 2);
    ctx.fillStyle = petalColor;
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#2E2420';
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, petalR * 0.65, 0, Math.PI * 2);
  ctx.fillStyle = coreColor;
  ctx.fill();
  ctx.restore();
}

function loadLocalImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * 离屏 Canvas 合成 1080×1920 (9:16) 日系彩漫跨年纪念明信片 PNG DataURL
 * 直接嵌入原著画风高清 2D 彩漫合影插画 (postcard_illustration.webp)，兼容微信长按保存
 */
export async function renderPostcardDataUrl(
  fortune: OmikujiFortune,
  allEggsUnlocked: boolean
): Promise<string> {
  const heroImg = await loadLocalImage(postcardHeroUrl);

  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const INK = '#2E2420';
  const PAPER = '#FCF6E8';
  const serifFont = '"Songti SC", "STSong", "SimSun", "Noto Serif SC", Georgia, serif';
  const sansFont = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

  // 1. 宣纸底纹与暖灰轻网点
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(214, 198, 174, 0.34)';
  for (let y = 24; y < H; y += 18) {
    for (let x = 24; x < W; x += 18) {
      ctx.beginPath();
      ctx.arc(x, y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. 彩漫单行本双墨线外框
  drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 20);
  ctx.fillStyle = '#FFFDF8';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = INK;
  ctx.stroke();

  drawRoundedRect(ctx, 50, 50, W - 100, H - 100, 14);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(46, 36, 32, 0.42)';
  ctx.stroke();

  // 3. 左上角「2027 新年特别篇」角标
  ctx.save();
  ctx.translate(76, 72);
  ctx.rotate(-0.035);
  drawRoundedRect(ctx, 4, 5, 256, 50, 8);
  ctx.fillStyle = INK;
  ctx.fill();
  drawRoundedRect(ctx, 0, 0, 256, 50, 8);
  ctx.fillStyle = '#D95843';
  ctx.fill();
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.fillStyle = '#FFFDF7';
  ctx.font = `bold 24px ${serifFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(NEW_YEAR_CONFIG.mangaBadge, 128, 26);
  ctx.restore();

  if (allEggsUnlocked) {
    ctx.save();
    drawRoundedRect(ctx, W - 322, 72, 246, 46, 23);
    ctx.fillStyle = '#FBE8E7';
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#D95843';
    ctx.stroke();
    ctx.fillStyle = '#D95843';
    ctx.font = `bold 20px ${sansFont}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦ 暖桌待机全剧场达成', W - 199, 96);
    ctx.restore();
  }

  // 4. 封面主标题：「2027 新年快乐」
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#D95843';
  ctx.font = `bold 21px ${sansFont}`;
  ctx.fillText('EDO KOTATSU WINTER MANGA SPECIAL', W / 2, 162);

  ctx.fillStyle = INK;
  ctx.font = `900 74px ${serifFont}`;
  ctx.fillText('2027 新年快乐', W / 2, 236);

  ctx.fillStyle = '#6E533E';
  ctx.font = `bold 27px ${serifFont}`;
  ctx.fillText(`《${NEW_YEAR_CONFIG.mangaTitle}》`, W / 2, 294);
  ctx.restore();

  drawPlumFlower(ctx, 164, 224, 11, '#F2B8B5', '#D95843');
  drawPlumFlower(ctx, W - 164, 224, 11, '#FFE4B5', '#D95843');

  // 5. 高清 2D 日漫跨年暖桌合影插画主画框
  const panelX = 82;
  const panelY = 330;
  const panelW = W - 164; // 916
  const panelH = 516;

  drawRoundedRect(ctx, panelX + 6, panelY + 6, panelW, panelH, 16);
  ctx.fillStyle = 'rgba(46, 36, 32, 0.14)';
  ctx.fill();

  ctx.save();
  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 16);
  ctx.clip();

  if (heroImg) {
    // Cover 模式等比居中裁切绘制高清 2D 彩漫暖桌插画
    const imgRatio = heroImg.width / heroImg.height;
    const boxRatio = panelW / panelH;
    let drawW = panelW;
    let drawH = panelH;
    let dx = panelX;
    let dy = panelY;

    if (imgRatio > boxRatio) {
      drawH = panelH;
      drawW = panelH * imgRatio;
      dx = panelX - (drawW - panelW) / 2;
    } else {
      drawW = panelW;
      drawH = panelW / imgRatio;
      dy = panelY - (drawH - panelH) * 0.45;
    }
    ctx.drawImage(heroImg, dx, dy, drawW, drawH);
  } else {
    ctx.fillStyle = '#2B3B5C';
    ctx.fillRect(panelX, panelY, panelW, panelH);
  }
  ctx.restore();

  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 16);
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // 6. 中部：《银魂 × 轻松熊》2027 限定御神签卡片
  const omiX = 82;
  const omiY = 876;
  const omiW = W - 164;
  const omiH = 278;

  drawRoundedRect(ctx, omiX + 5, omiY + 5, omiW, omiH, 14);
  ctx.fillStyle = 'rgba(217, 88, 67, 0.15)';
  ctx.fill();

  drawRoundedRect(ctx, omiX, omiY, omiW, omiH, 14);
  ctx.fillStyle = '#FFFDF9';
  ctx.fill();
  ctx.lineWidth = 3.8;
  ctx.strokeStyle = '#D95843';
  ctx.stroke();

  drawRoundedRect(ctx, omiX + 28, omiY + 22, 152, 44, 6);
  ctx.fillStyle = '#D95843';
  ctx.fill();
  ctx.fillStyle = '#FFFDF7';
  ctx.font = `900 25px ${serifFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(fortune.rank, omiX + 104, omiY + 45);

  ctx.fillStyle = INK;
  ctx.font = `bold 31px ${serifFont}`;
  ctx.textAlign = 'left';
  ctx.fillText(`「${fortune.title}」`, omiX + 196, omiY + 45);

  ctx.strokeStyle = 'rgba(217, 88, 67, 0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(omiX + 28, omiY + 82);
  ctx.lineTo(omiX + omiW - 28, omiY + 82);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.font = `500 22.5px ${sansFont}`;
  ctx.fillStyle = INK;
  ctx.textBaseline = 'top';

  let curOmiY = omiY + 98;
  wrapCjkText(ctx, `【桂的判词】${fortune.gintamaVerdict}`, omiW - 56)
    .slice(0, 2)
    .forEach((ln) => {
      ctx.fillText(ln, omiX + 28, curOmiY);
      curOmiY += 33;
    });

  curOmiY += 5;
  wrapCjkText(ctx, `【轻松熊宜忌】${fortune.rilakkumaAdvice}`, omiW - 56)
    .slice(0, 2)
    .forEach((ln) => {
      ctx.fillText(ln, omiX + 28, curOmiY);
      curOmiY += 33;
    });

  ctx.fillStyle = '#8A674D';
  ctx.font = `bold 20.5px ${sansFont}`;
  ctx.fillText(`✦ 2027 幸运物：${fortune.luckyItem}`, omiX + 28, omiY + omiH - 39);

  // 7. 下部：专属跨年信笺与朱红手绘方章
  const letX = 82;
  const letY = 1184;
  const letW = W - 164;
  const letH = 656;

  drawRoundedRect(ctx, letX + 5, letY + 5, letW, letH, 14);
  ctx.fillStyle = 'rgba(46, 36, 32, 0.12)';
  ctx.fill();

  drawRoundedRect(ctx, letX, letY, letW, letH, 14);
  ctx.fillStyle = '#FCF7EB';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(210, 194, 170, 0.55)';
  ctx.lineWidth = 1.5;
  for (let ly = letY + 92; ly < letY + letH - 40; ly += 43) {
    ctx.beginPath();
    ctx.moveTo(letX + 34, ly);
    ctx.lineTo(letX + letW - 34, ly);
    ctx.stroke();
  }

  ctx.fillStyle = INK;
  ctx.font = `bold 28px ${serifFont}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(getLetterSalutation(), letX + 38, letY + 34);

  ctx.font = `400 22.5px ${sansFont}`;
  let textY = letY + 88;
  const maxTextW = letW - 76;

  NEW_YEAR_CONFIG.letter.paragraphs.forEach((para) => {
    wrapCjkText(ctx, `　　${para}`, maxTextW).forEach((ln) => {
      if (textY < letY + letH - 142) {
        ctx.fillText(ln, letX + 38, textY);
        textY += 37;
      }
    });
    textY += 10;
  });

  const stampSize = 110;
  const stampX = letX + letW - stampSize - 42;
  const stampY = letY + letH - stampSize - 32;

  ctx.fillStyle = INK;
  ctx.font = `bold 25px ${serifFont}`;
  ctx.textAlign = 'right';
  ctx.fillText(getLetterSignature(), stampX - 24, stampY + 26);

  ctx.fillStyle = '#7D634D';
  ctx.font = `500 20px ${sansFont}`;
  ctx.fillText(NEW_YEAR_CONFIG.letter.dateNote, stampX - 24, stampY + 62);

  ctx.save();
  ctx.translate(stampX + stampSize / 2, stampY + stampSize / 2);
  ctx.rotate(-0.05);
  drawRoundedRect(ctx, -stampSize / 2, -stampSize / 2, stampSize, stampSize, 8);
  ctx.fillStyle = '#D95843';
  ctx.fill();

  drawRoundedRect(
    ctx,
    -stampSize / 2 + 8,
    -stampSize / 2 + 8,
    stampSize - 16,
    stampSize - 16,
    4
  );
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PAPER;
  ctx.stroke();

  ctx.fillStyle = PAPER;
  ctx.font = `900 21px ${serifFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(NEW_YEAR_CONFIG.letter.stampTop, 0, -20);

  ctx.beginPath();
  ctx.moveTo(-36, 0);
  ctx.lineTo(36, 0);
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = 'rgba(252, 246, 232, 0.75)';
  ctx.stroke();

  ctx.fillText(NEW_YEAR_CONFIG.letter.stampBottom, 0, 21);
  ctx.restore();

  return canvas.toDataURL('image/png');
}
