import {
  getLetterSalutation,
  getLetterSignature,
  NEW_YEAR_CONFIG,
  OmikujiFortune,
} from '../config/newYearConfig';

/**
 * 中文与混排自动断行辅助（避开行首标点）
 */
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

/**
 * 绘制五瓣手绘冬梅小花
 */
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

/**
 * 离屏 Canvas 合成 1080×1920 (9:16) 日系彩漫跨年纪念卡 PNG DataURL
 * 100% 本地矢量绘制，零外部图片跨域污染，微信内长按 <img> 即可保存至相册
 */
export function renderPostcardDataUrl(
  fortune: OmikujiFortune,
  allEggsUnlocked: boolean
): string {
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

  // 1. 宣纸漫画底色与轻网点肌理
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(214, 198, 174, 0.36)';
  for (let y = 24; y < H; y += 18) {
    for (let x = 24; x < W; x += 18) {
      ctx.beginPath();
      ctx.arc(x, y, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. 彩漫单行本双层墨线外框
  drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 20);
  ctx.fillStyle = '#FFFDF8';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = INK;
  ctx.stroke();

  drawRoundedRect(ctx, 50, 50, W - 100, H - 100, 14);
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = 'rgba(46, 36, 32, 0.45)';
  ctx.stroke();

  // 3. 左上角微斜「2027 新年特别篇」漫画角标
  ctx.save();
  ctx.translate(76, 74);
  ctx.rotate(-0.035);
  drawRoundedRect(ctx, 4, 5, 256, 52, 8);
  ctx.fillStyle = INK;
  ctx.fill();
  drawRoundedRect(ctx, 0, 0, 256, 52, 8);
  ctx.fillStyle = '#D95843';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.fillStyle = '#FFFDF7';
  ctx.font = `bold 24px ${serifFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(NEW_YEAR_CONFIG.mangaBadge, 128, 27);
  ctx.restore();

  if (allEggsUnlocked) {
    ctx.save();
    drawRoundedRect(ctx, W - 322, 74, 246, 46, 23);
    ctx.fillStyle = '#FBE8E7';
    ctx.fill();
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = '#D95843';
    ctx.stroke();
    ctx.fillStyle = '#D95843';
    ctx.font = `bold 20px ${sansFont}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦ 五枚冬梅全彩蛋达成', W - 199, 98);
    ctx.restore();
  }

  // 4. 封面主标题：「2027 新年快乐」
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#D95843';
  ctx.font = `bold 22px ${sansFont}`;
  ctx.fillText('EDO KOTATSU WINTER MANGA SPECIAL', W / 2, 168);

  ctx.fillStyle = INK;
  ctx.font = `900 76px ${serifFont}`;
  ctx.fillText('2027 新年快乐', W / 2, 244);

  ctx.fillStyle = '#6E533E';
  ctx.font = `bold 28px ${serifFont}`;
  ctx.fillText(`《${NEW_YEAR_CONFIG.mangaTitle}》`, W / 2, 304);
  ctx.restore();

  drawPlumFlower(ctx, 162, 232, 11, '#F2B8B5', '#D95843');
  drawPlumFlower(ctx, W - 162, 232, 11, '#FFE4B5', '#D95843');

  // 5. 核心原作感彩漫插画分镜框（冬夜星空烟花 + 桂小太郎 + 轻松熊 + 鼻孔鸡暖桌合影）
  const panelX = 82;
  const panelY = 342;
  const panelW = W - 164;
  const panelH = 470;

  ctx.save();
  drawRoundedRect(ctx, panelX + 6, panelY + 6, panelW, panelH, 16);
  ctx.fillStyle = 'rgba(46, 36, 32, 0.14)';
  ctx.fill();

  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 16);
  ctx.clip();

  // 冬夜靛蓝星空渐变
  const skyGrad = ctx.createLinearGradient(0, panelY, 0, panelY + panelH);
  skyGrad.addColorStop(0, '#1C2740');
  skyGrad.addColorStop(0.62, '#2B3B5C');
  skyGrad.addColorStop(0.63, '#DFD3B6');
  skyGrad.addColorStop(1, '#D5C5A3');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(panelX, panelY, panelW, panelH);

  // 星空彩漫光晕烟花与星点
  const drawMiniFirework = (fx: number, fy: number, r: number, col: string) => {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(fx + Math.cos(a) * (r * 0.25), fy + Math.sin(a) * (r * 0.25));
      ctx.lineTo(fx + Math.cos(a) * r, fy + Math.sin(a) * r);
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * (r + 7), fy + Math.sin(a) * (r + 7), 3.4, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFDF7';
      ctx.fill();
    }
  };
  drawMiniFirework(panelX + 165, panelY + 95, 48, '#FFE4B5');
  drawMiniFirework(panelX + panelW - 165, panelY + 86, 52, '#F2B8B5');
  drawMiniFirework(panelX + panelW * 0.52, panelY + 66, 36, '#F6B06C');

  // 室内榻榻米分界木槛
  ctx.fillStyle = '#6E482E';
  ctx.fillRect(panelX, panelY + panelH * 0.61, panelW, 14);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(panelX, panelY + panelH * 0.61, panelW, 14);

  // --- 插画角色 A：左侧桂小太郎（严格还原中分长直发+长鬓发+蓝和服浅灰羽织） ---
  ctx.save();
  const kx = panelX + 245;
  const ky = panelY + 235;

  // 后背黑长直发
  ctx.fillStyle = '#1D1F24';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(kx - 54, ky - 46);
  ctx.lineTo(kx - 76, ky + 145);
  ctx.lineTo(kx + 76, ky + 145);
  ctx.lineTo(kx + 54, ky - 46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 浅青灰羽织与深蓝和服
  ctx.fillStyle = '#CFD8E3';
  ctx.beginPath();
  ctx.moveTo(kx - 46, ky + 42);
  ctx.lineTo(kx - 105, ky + 76);
  ctx.lineTo(kx - 115, ky + 165);
  ctx.lineTo(kx + 115, ky + 165);
  ctx.lineTo(kx + 105, ky + 76);
  ctx.lineTo(kx + 46, ky + 42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#385A8F';
  ctx.beginPath();
  ctx.moveTo(kx - 38, ky + 42);
  ctx.lineTo(kx + 38, ky + 42);
  ctx.lineTo(kx + 44, ky + 165);
  ctx.lineTo(kx - 44, ky + 165);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 白色内领 V 字
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(kx - 22, ky + 36);
  ctx.lineTo(kx, ky + 82);
  ctx.lineTo(kx + 22, ky + 36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 清俊脸型
  ctx.fillStyle = '#FBE5D2';
  ctx.beginPath();
  ctx.moveTo(kx - 42, ky - 42);
  ctx.quadraticCurveTo(kx - 41, ky + 22, kx, ky + 42);
  ctx.quadraticCurveTo(kx + 41, ky + 22, kx + 42, ky - 42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 细长眉与沉静眼眸
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(kx - 30, ky - 14);
  ctx.quadraticCurveTo(kx - 18, ky - 17, kx - 8, ky - 13);
  ctx.moveTo(kx + 8, ky - 13);
  ctx.quadraticCurveTo(kx + 18, ky - 17, kx + 30, ky - 14);
  ctx.stroke();

  ctx.fillStyle = '#593E2E';
  ctx.beginPath();
  ctx.arc(kx - 18, ky - 3, 4.8, 0, Math.PI * 2);
  ctx.arc(kx + 18, ky - 3, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(kx - 29, ky - 4);
  ctx.quadraticCurveTo(kx - 18, ky - 9, kx - 8, ky - 4);
  ctx.moveTo(kx + 8, ky - 4);
  ctx.quadraticCurveTo(kx + 18, ky - 9, kx + 29, ky - 4);
  ctx.stroke();

  // 温和浅笑嘴角
  ctx.beginPath();
  ctx.moveTo(kx - 9, ky + 23);
  ctx.quadraticCurveTo(kx, ky + 26, kx + 9, ky + 23);
  ctx.stroke();

  // 乌黑前额刘海 + 两侧贴颊长鬓发 + 锯齿高光
  ctx.fillStyle = '#1D1F24';
  ctx.beginPath();
  ctx.moveTo(kx - 50, ky - 28);
  ctx.bezierCurveTo(kx - 50, ky - 74, kx - 22, ky - 88, kx, ky - 88);
  ctx.bezierCurveTo(kx + 22, ky - 88, kx + 50, ky - 74, kx + 50, ky - 28);
  ctx.lineTo(kx + 38, ky - 8);
  ctx.lineTo(kx + 28, ky - 28);
  ctx.lineTo(kx + 16, ky - 6);
  ctx.lineTo(kx + 5, ky - 28);
  ctx.lineTo(kx - 5, ky - 6);
  ctx.lineTo(kx - 16, ky - 28);
  ctx.lineTo(kx - 28, ky - 8);
  ctx.lineTo(kx - 38, ky - 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 长鬓发
  ctx.beginPath();
  ctx.moveTo(kx - 49, ky - 34);
  ctx.lineTo(kx - 45, ky + 108);
  ctx.lineTo(kx - 36, ky + 95);
  ctx.lineTo(kx - 38, ky - 24);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(kx + 49, ky - 34);
  ctx.lineTo(kx + 45, ky + 108);
  ctx.lineTo(kx + 36, ky + 95);
  ctx.lineTo(kx + 38, ky - 24);
  ctx.closePath();
  ctx.fill();

  // 头发锯齿高光带
  ctx.strokeStyle = 'rgba(130, 140, 160, 0.65)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(kx - 36, ky - 48);
  ctx.lineTo(kx - 24, ky - 54);
  ctx.lineTo(kx - 15, ky - 46);
  ctx.lineTo(kx - 2, ky - 55);
  ctx.lineTo(kx + 10, ky - 46);
  ctx.lineTo(kx + 24, ky - 54);
  ctx.lineTo(kx + 35, ky - 47);
  ctx.stroke();
  ctx.restore();

  // --- 插画角色 B：中央偏右 轻松熊（原作梨形圆头+黄耳芯+白嘴套人字嘴） ---
  ctx.save();
  const rx = panelX + 545;
  const ry = panelY + 258;

  // 双圆耳
  [
    { ex: rx - 62, ey: ry - 52 },
    { ex: rx + 62, ey: ry - 52 },
  ].forEach(({ ex, ey }) => {
    ctx.beginPath();
    ctx.arc(ex, ey, 25, 0, Math.PI * 2);
    ctx.fillStyle = '#9D6538';
    ctx.fill();
    ctx.lineWidth = 4.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(ex, ey + 2, 14.5, 0, Math.PI * 2);
    ctx.fillStyle = '#F7C942';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.stroke();
  });

  // 身体与白肚皮
  ctx.beginPath();
  ctx.ellipse(rx, ry + 92, 66, 54, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#9D6538';
  ctx.fill();
  ctx.lineWidth = 4.2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(rx, ry + 95, 42, 34, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFDF7';
  ctx.fill();
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // 微宽圆润头部
  ctx.beginPath();
  ctx.ellipse(rx, ry, 79, 63, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#9D6538';
  ctx.fill();
  ctx.lineWidth = 4.4;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // 腮红与黑豆圆眼
  ctx.fillStyle = 'rgba(242, 184, 181, 0.7)';
  ctx.beginPath();
  ctx.ellipse(rx - 54, ry + 14, 12, 7.5, 0, 0, Math.PI * 2);
  ctx.ellipse(rx + 54, ry + 14, 12, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#231915';
  ctx.beginPath();
  ctx.arc(rx - 39, ry - 1, 7.4, 0, Math.PI * 2);
  ctx.arc(rx + 39, ry - 1, 7.4, 0, Math.PI * 2);
  ctx.fill();

  // 纯白嘴套 + 深棕鼻 + 人字嘴
  ctx.beginPath();
  ctx.ellipse(rx, ry + 10, 23.5, 17, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(rx, ry + 3.5, 5.6, 4.4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(rx, ry + 6.5);
  ctx.lineTo(rx - 9.5, ry + 17);
  ctx.moveTo(rx, ry + 6.5);
  ctx.lineTo(rx + 9.5, ry + 17);
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  // --- 插画角色 C：右侧 鼻孔鸡（鹅黄圆胖身+两根翘毛+红白头巾+大鼻孔） ---
  ctx.save();
  const cx = panelX + 755;
  const cy = panelY + 298;

  // 头顶两根翘呆毛
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 2, cy - 48);
  ctx.quadraticCurveTo(cx - 8, cy - 63, cx - 14, cy - 67);
  ctx.moveTo(cx + 2, cy - 48);
  ctx.quadraticCurveTo(cx + 8, cy - 63, cx + 14, cy - 67);
  ctx.stroke();

  // 鹅黄胖球身体
  ctx.beginPath();
  ctx.ellipse(cx, cy, 52, 49, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#F9CD3E';
  ctx.fill();
  ctx.lineWidth = 4.2;
  ctx.stroke();

  // 新年红白头巾
  ctx.beginPath();
  ctx.rect(cx - 42, cy - 29, 84, 9);
  ctx.fillStyle = '#FFFDF7';
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.fillStyle = '#D95843';
  for (let hx = cx - 34; hx <= cx + 24; hx += 18) {
    ctx.fillRect(hx, cy - 28, 9, 7);
  }

  // 黑豆眼 + 淡橙厚嘴唇 + 两个大鼻孔
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(cx - 27, cy - 2, 4.8, 0, Math.PI * 2);
  ctx.arc(cx + 27, cy - 2, 4.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, 15.5, 10.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#F5A133';
  ctx.fill();
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(cx - 5.2, cy + 3, 2.5, 3.8, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 5.2, cy + 3, 2.5, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 前景江户暖桌桌面与红白格纹被
  ctx.fillStyle = '#D95843';
  ctx.beginPath();
  ctx.moveTo(panelX + 75, panelY + 382);
  ctx.lineTo(panelX + panelW - 75, panelY + 382);
  ctx.lineTo(panelX + panelW - 25, panelY + panelH + 10);
  ctx.lineTo(panelX + 25, panelY + panelH + 10);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // 暖桌木桌面
  drawRoundedRect(ctx, panelX + 95, panelY + 356, panelW - 190, 34, 8);
  ctx.fillStyle = '#784E32';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // 桌面甜蜜柑点缀
  [panelX + 410, panelX + 448, panelX + 429].forEach((mx, idx) => {
    ctx.beginPath();
    ctx.arc(mx, panelY + (idx === 2 ? 336 : 347), 16, 0, Math.PI * 2);
    ctx.fillStyle = '#F79E38';
    ctx.fill();
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = INK;
    ctx.stroke();
  });

  ctx.restore();

  // 插画分镜外墨框
  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 16);
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // 6. 中部：《银魂 × 轻松熊》2027 限定御神签卡片
  const omiX = 82;
  const omiY = 846;
  const omiW = W - 164;
  const omiH = 290;

  drawRoundedRect(ctx, omiX + 5, omiY + 5, omiW, omiH, 14);
  ctx.fillStyle = 'rgba(217, 88, 67, 0.16)';
  ctx.fill();

  drawRoundedRect(ctx, omiX, omiY, omiW, omiH, 14);
  ctx.fillStyle = '#FFFDF9';
  ctx.fill();
  ctx.lineWidth = 3.8;
  ctx.strokeStyle = '#D95843';
  ctx.stroke();

  // 签头等级标签
  drawRoundedRect(ctx, omiX + 28, omiY + 24, 152, 46, 6);
  ctx.fillStyle = '#D95843';
  ctx.fill();
  ctx.fillStyle = '#FFFDF7';
  ctx.font = `900 26px ${serifFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(fortune.rank, omiX + 104, omiY + 48);

  ctx.fillStyle = INK;
  ctx.font = `bold 32px ${serifFont}`;
  ctx.textAlign = 'left';
  ctx.fillText(`「${fortune.title}」`, omiX + 196, omiY + 48);

  ctx.strokeStyle = 'rgba(217, 88, 67, 0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(omiX + 28, omiY + 88);
  ctx.lineTo(omiX + omiW - 28, omiY + 88);
  ctx.stroke();
  ctx.setLineDash([]);

  // 判词与宜忌换行绘制
  ctx.font = `500 23px ${sansFont}`;
  ctx.fillStyle = INK;
  ctx.textBaseline = 'top';

  const verdictLines = wrapCjkText(ctx, `【桂的判词】${fortune.gintamaVerdict}`, omiW - 56);
  let curOmiY = omiY + 104;
  verdictLines.slice(0, 2).forEach((ln) => {
    ctx.fillText(ln, omiX + 28, curOmiY);
    curOmiY += 34;
  });

  curOmiY += 6;
  const adviceLines = wrapCjkText(ctx, `【轻松熊宜忌】${fortune.rilakkumaAdvice}`, omiW - 56);
  adviceLines.slice(0, 2).forEach((ln) => {
    ctx.fillText(ln, omiX + 28, curOmiY);
    curOmiY += 34;
  });

  ctx.fillStyle = '#8A674D';
  ctx.font = `bold 21px ${sansFont}`;
  ctx.fillText(`✦ 2027 幸运物：${fortune.luckyItem}`, omiX + 28, omiY + omiH - 42);

  // 7. 下部：专属跨年寄语信笺 + 朱红手绘方章
  const letX = 82;
  const letY = 1168;
  const letW = W - 164;
  const letH = 668;

  drawRoundedRect(ctx, letX + 5, letY + 5, letW, letH, 14);
  ctx.fillStyle = 'rgba(46, 36, 32, 0.12)';
  ctx.fill();

  drawRoundedRect(ctx, letX, letY, letW, letH, 14);
  ctx.fillStyle = '#FCF7EB';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // 信笺淡横线
  ctx.strokeStyle = 'rgba(210, 194, 170, 0.55)';
  ctx.lineWidth = 1.5;
  for (let ly = letY + 95; ly < letY + letH - 40; ly += 44) {
    ctx.beginPath();
    ctx.moveTo(letX + 34, ly);
    ctx.lineTo(letX + letW - 34, ly);
    ctx.stroke();
  }

  // 称呼
  ctx.fillStyle = INK;
  ctx.font = `bold 28px ${serifFont}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(getLetterSalutation(), letX + 38, letY + 36);

  // 正文段落绘制
  ctx.font = `400 24px ${sansFont}`;
  let textY = letY + 92;
  const maxTextW = letW - 76;

  NEW_YEAR_CONFIG.letter.paragraphs.forEach((para) => {
    const wrapped = wrapCjkText(ctx, `　　${para}`, maxTextW);
    wrapped.forEach((ln) => {
      if (textY < letY + letH - 165) {
        ctx.fillText(ln, letX + 38, textY);
        textY += 42;
      }
    });
    textY += 10;
  });

  // 落款与朱红手绘方章「新年快乐 / 岁岁平安」
  const stampSize = 112;
  const stampX = letX + letW - stampSize - 42;
  const stampY = letY + letH - stampSize - 34;

  ctx.fillStyle = INK;
  ctx.font = `bold 25px ${serifFont}`;
  ctx.textAlign = 'right';
  ctx.fillText(getLetterSignature(), stampX - 24, stampY + 26);

  ctx.fillStyle = '#7D634D';
  ctx.font = `500 20px ${sansFont}`;
  ctx.fillText(NEW_YEAR_CONFIG.letter.dateNote, stampX - 24, stampY + 64);

  // 朱红篆刻方章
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
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = PAPER;
  ctx.stroke();

  ctx.fillStyle = PAPER;
  ctx.font = `900 26px ${serifFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(NEW_YEAR_CONFIG.letter.stampTop, 0, -20);

  ctx.beginPath();
  ctx.moveTo(-36, 0);
  ctx.lineTo(36, 0);
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = 'rgba(252, 246, 232, 0.75)';
  ctx.stroke();

  ctx.fillText(NEW_YEAR_CONFIG.letter.stampBottom, 0, 22);
  ctx.restore();

  return canvas.toDataURL('image/png');
}
