import { cards, displayedLabel, fields, fieldValue, periodParts } from './data.js';

const ink = '#2c1c1c';
const muted = '#624a47';
const red = '#9e252b';
const ivory = '#fff6ed';
const rule = '#e5d5cd';
const fontFamily = '"Open Sans", sans-serif';

const layouts = {
  45: { margin: 74, top: 72, bottom: 1274, titleY: 398, motifX: 675, motifY: 698 },
  916: { margin: 74, top: 221, bottom: 1655, titleY: 615, motifX: 652, motifY: 963 },
  169: { margin: 98, top: 68, bottom: 1008, titleY: 285, motifX: 1390, motifY: 593 },
};

const readImage = src => new Promise(resolve => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => resolve(null);
  image.src = src;
});

let marks = [];
export const artReady = Promise.all([
  readImage('assets/cro-mg.png'),
  readImage('assets/cro-mg-branco.png'),
  ...[400, 600, 700, 800].map(weight => document.fonts.load(weight + ' 36px "Open Sans"').catch(() => [])),
]).then(([color, white]) => { marks = [color, white]; });

function setFont(ctx, size, weight, spacing = 0) {
  ctx.font = weight + ' ' + size + 'px ' + fontFamily;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.letterSpacing = spacing + 'px';
}

function line(ctx, text, x, y, size, weight, color, spacing = 0) {
  setFont(ctx, size, weight, spacing);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y + size * .85);
}

function box(ctx, x, y, w, h, radius, fill, stroke = '') {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.lineWidth = 2;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function segment(ctx, x, y, toX, toY, color, width = 1) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(toX, toY);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

function dot(ctx, x, y, radius, fill) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function splitLines(ctx, text, width) {
  return text.trim().split('\n').flatMap(paragraph => {
    if (!paragraph.trim()) return [''];
    const output = [];
    let pending = '';
    for (const word of paragraph.trim().split(/\s+/)) {
      const joined = pending ? pending + ' ' + word : word;
      if (ctx.measureText(joined).width <= width) {
        pending = joined;
        continue;
      }
      if (pending) output.push(pending);
      pending = '';
      for (const character of word) {
        if (pending && ctx.measureText(pending + character).width > width) {
          output.push(pending);
          pending = '';
        }
        pending += character;
      }
    }
    if (pending) output.push(pending);
    return output;
  });
}

function textLayout(ctx, text, width, options) {
  const { size, min = size, color = ink, weight = 700, spacing = 0, leading = 1.18, maxHeight = Infinity } = options;
  let chosen = size;
  let lines = [];
  let height = 0;
  if (text.trim()) {
    while (true) {
      setFont(ctx, chosen, weight, spacing);
      lines = splitLines(ctx, text, width);
      height = (lines.length - 1) * chosen * leading + chosen;
      if (height <= maxHeight || chosen <= min) break;
      chosen = Math.max(min, chosen - 2);
    }
  }
  return {
    height,
    draw(x, y) {
      lines.forEach((value, i) => line(ctx, value, x, y + i * chosen * leading, chosen, weight, color, spacing));
    },
  };
}

function fitLine(ctx, text, width, size, weight, spacing = 0) {
  setFont(ctx, size, weight, spacing);
  const measured = ctx.measureText(text).width;
  return measured > width ? Math.floor(size * width / measured) : size;
}

function drawBrand(ctx, x, y, width, dark) {
  const mark = marks[Number(dark)];
  if (mark) {
    ctx.drawImage(mark, x, y, width, width * mark.height / mark.width);
  } else {
    line(ctx, 'CRO-MG', x, y, 37, 800, dark ? ivory : red, -.7);
  }
}

function periodChip(ctx, period, maxX, y, dark = false, alignLeft = false) {
  const { month, year } = periodParts(period);
  const name = (month + ' ' + year).toLocaleUpperCase('pt-BR');
  setFont(ctx, 22, 800, 1.5);
  const width = ctx.measureText(name).width + 62;
  const x = alignLeft ? maxX : maxX - width;
  box(ctx, x, y, width, 46, 23, dark ? '#ffffff12' : '#f2e2dc', dark ? '#ffffff44' : '');
  dot(ctx, x + 22, y + 23, 4, dark ? '#f78777' : red);
  line(ctx, name, x + 37, y + 12, 22, 800, dark ? ivory : '#7c2529', 1.5);
}

function seriesFooter(ctx, format, layout, index, dark = false) {
  const { margin, bottom } = layout;
  segment(ctx, margin, bottom - 69, format.width - margin, bottom - 69, dark ? '#fff6ed53' : rule, 2);
  drawBrand(ctx, margin, bottom - 44, dark ? 319 : 334, dark);
  const count = String(index + 1).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0');
  setFont(ctx, 23, 700, 2.4);
  line(ctx, count, format.width - margin - ctx.measureText(count).width, bottom - 28, 23, 700,
    dark ? '#f4d0c5' : '#725450', 2.4);
}

function darkBackdrop(ctx, format, layout, close = false) {
  const { width, height } = format;
  const ground = ctx.createLinearGradient(0, 0, width, height);
  ground.addColorStop(0, '#210d12');
  ground.addColorStop(.63, '#45151d');
  ground.addColorStop(1, '#8f232a');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, width, height);

  const { motifX, motifY } = layout;
  const x = motifX + (close ? 135 : 38);
  const y = motifY + (close ? 45 : 104);
  const glow = ctx.createRadialGradient(x + 120, y - 65, 0, x + 100, y - 65, 590);
  glow.addColorStop(0, close ? '#c63f454f' : '#d746426b');
  glow.addColorStop(.57, '#b9353c35');
  glow.addColorStop(1, '#b9353c00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  for (let row = Math.max(20, y - 560); row < Math.min(height, y + 500); row += 21) {
    for (let col = Math.max(22, x - 450); col < width; col += 21) {
      const distance = Math.hypot(col - x, row - y);
      if (distance < 540) {
        dot(ctx, col, row, 1.65, 'rgba(255,193,175,' + (.22 * (1 - distance / 560)).toFixed(3) + ')');
      }
    }
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-.31);
  for (const [index, radius] of [214, 277, 360, 452, 554].entries()) {
    ctx.beginPath();
    ctx.ellipse(0, 0, radius, radius * .76, 0, 0, Math.PI * 2);
    ctx.strokeStyle = index === 1 ? '#ef9b8b48' : '#f8948330';
    ctx.lineWidth = index === 1 ? 2.3 : 1.6;
    ctx.stroke();
  }
  ctx.restore();

  if (!close) {
    const barBase = y + (format.key === '169' ? 170 : 195);
    const step = format.key === '169' ? 120 : 92;
    const barWidth = step * .66;
    const first = x - step * 1.72;
    [112, 184, 260, 351, 450].forEach((height, index) => {
      const left = first + step * index;
      const light = ctx.createLinearGradient(left, barBase - height, left + barWidth, barBase);
      light.addColorStop(0, '#ff7669a8');
      light.addColorStop(.45, '#c43643af');
      light.addColorStop(1, '#9d263b27');
      box(ctx, left, barBase - height, barWidth, height, 7, light, '#ffd2b858');
      segment(ctx, left + 8, barBase - height + 1, left + barWidth - 8, barBase - height + 1, '#ffc6a8bb', 2);
    });
    segment(ctx, first - 35, barBase + 13, first + step * 5 + 12, barBase + 13, '#ffaa9568', 2);
    const points = [112, 184, 260, 351, 450].map((height, n) => [first + step * n + barWidth / 2, barBase - height - 27]);
    points.slice(1).forEach(([px, py], i) => segment(ctx, ...points[i], px, py, '#ffb6a579', 2));
    points.forEach(([px, py]) => dot(ctx, px, py, 4, '#ffb8a4cb'));
  }

  const shade = ctx.createLinearGradient(width * .14, 0, width * .95, 0);
  shade.addColorStop(0, close ? '#260c1460' : '#250e1390');
  shade.addColorStop(.55, '#270b150f');
  shade.addColorStop(1, '#260c1400');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
}

function cover(ctx, format, layout, edition, period) {
  darkBackdrop(ctx, format, layout);
  const { margin: x, top, bottom, titleY: y } = layout;
  const wide = format.key === '169';
  const width = format.width - x * 2;
  periodChip(ctx, period, x, top + 3, true, true);
  segment(ctx, x, top + 76, format.width - x, top + 76, '#ffffff42', 2);

  const titleSize = wide ? 160 : 141;
  const secondSize = wide ? 143 : 125;
  line(ctx, 'CRO-MG', x - 5, y, titleSize, 800, ivory, -9);
  line(ctx, 'em números', x - 4, y + titleSize * .96, secondSize, 800, ivory, -7.5);

  const tagY = y + titleSize * .96 + secondSize + (wide ? 42 : 31);
  const accent = '#ffa28c';
  box(ctx, x, tagY + 4, 42, 5, 2.5, accent);
  textLayout(ctx, edition.tagline, Math.min(width - 63, wide ? 865 : 760), {
    size: wide ? 30 : 27, min: 20, weight: 700, spacing: .3, color: '#ffe6d8', maxHeight: 66,
  }).draw(x + 63, tagY - 6);

  const call = format.key === '45' ? edition.coverFeed : edition.coverOther;
  textLayout(ctx, call, Math.min(width - 64, wide ? 990 : 805), {
    size: wide ? 30 : 30, min: 21, weight: 600, leading: 1.22, color: ivory, maxHeight: 110,
  }).draw(x, bottom - 185);
  if (call.trim() && format.key === '45') {
    const arrowX = format.width - x - 41;
    segment(ctx, arrowX, bottom - 167, arrowX + 39, bottom - 167, accent, 3.3);
    segment(ctx, arrowX + 39, bottom - 167, arrowX + 27, bottom - 179, accent, 3.3);
    segment(ctx, arrowX + 39, bottom - 167, arrowX + 27, bottom - 155, accent, 3.3);
  }
  seriesFooter(ctx, format, layout, 0, true);
}

function closing(ctx, format, layout, edition, period) {
  darkBackdrop(ctx, format, layout, true);
  const { margin: x, top, bottom } = layout;
  const wide = format.key === '169';
  periodChip(ctx, period, x, top + 3, true, true);
  segment(ctx, x, top + 76, format.width - x, top + 76, '#ffffff42', 2);

  const quoteY = format.key === '916' ? 468 : wide ? 221 : 283;
  const titleY = quoteY + 121;
  const width = wide ? 1200 : 920;
  line(ctx, '“', x - 4, quoteY, 150, 800, '#f68f7b');
  const title = textLayout(ctx, edition.closingTitle, width, {
    size: wide ? 91 : 81, min: 44, weight: 800, spacing: -2.6, leading: 1.115, color: ivory,
    maxHeight: wide ? 315 : format.key === '916' ? 462 : 374,
  });
  title.draw(x, titleY);
  const body = textLayout(ctx, edition.closingBody, wide ? 930 : 868, {
    size: wide ? 32 : 34, min: 25, weight: 400, leading: 1.42, color: '#f6d9cd',
    maxHeight: Math.max(160, bottom - 116 - titleY - title.height - 41),
  });
  body.draw(x, titleY + title.height + 41);
  seriesFooter(ctx, format, layout, cards.length - 1, true);
}

function metricsHeader(ctx, format, layout, card, period) {
  const { margin: x, top } = layout;
  const { width, height } = format;
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#fbf7f1');
  bg.addColorStop(1, '#f4e9e2');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, top + 253);
  ctx.clip();
  for (const radius of [127, 169, 215, 263, 316, 371]) {
    ctx.beginPath();
    ctx.arc(width - 25, top - 83, radius, 0, Math.PI * 2);
    ctx.strokeStyle = '#ac52442a';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.restore();

  box(ctx, x, top + 18, 31, 6, 3, red);
  line(ctx, 'CRO-MG EM NÚMEROS', x + 46, top + 11, 22, 800, red, 2.8);
  periodChip(ctx, period, width - x, top - 1);
  segment(ctx, x, top + 70, width - x, top + 70, rule, 2);
  const titleY = top + 110;
  const title = textLayout(ctx, card.artName ?? card.name, width - x * 2, {
    size: format.key === '169' ? 83 : 74, min: 57, weight: 800, leading: 1.03, spacing: -2.8, maxHeight: 174,
  });
  title.draw(x - 2, titleY);
  return titleY + title.height + 38;
}

function tileValue(ctx, entry, x, y, width, size, color) {
  const { value, suffix } = entry;
  const symbol = suffix === '%';
  const suffixScale = symbol ? .55 : .34;
  setFont(ctx, size, 800, -size * .044);
  const num = ctx.measureText(value).width;
  setFont(ctx, size * suffixScale, 700);
  const extra = suffix ? ctx.measureText(suffix).width + (symbol ? 3 : 10) : 0;
  const scale = Math.min(1, width / (num + extra));
  const actual = Math.floor(size * scale);
  line(ctx, value, x, y, actual, 800, color, -actual * .044);
  const numWidth = ctx.measureText(value).width;
  if (suffix) {
    const suffixSize = actual * suffixScale;
    const yOffset = (actual - suffixSize) * .85;
    line(ctx, suffix, x + numWidth + (symbol ? 3 : 10), y + yOffset, suffixSize, 700, color);
  }
}

function tile(ctx, edition, key, x, y, w, h, { hero = false, row = false, feature = false } = {}) {
  const field = fields[key];
  const value = fieldValue(edition, field);
  const padX = w > 580 ? 35 : w > 390 ? 29 : 22;
  const padY = h > 265 ? 26 : 16;
  const lineWidth = w - padX * 2;
  let fill = '#fffaf6';
  if (hero) {
    fill = ctx.createLinearGradient(x, y, x + w, y + h);
    fill.addColorStop(0, '#521820');
    fill.addColorStop(1, '#8d2a31');
  }
  box(ctx, x, y, w, h, 22, fill, hero ? '' : '#e7d8ce');
  if (hero) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 22);
    ctx.clip();
    for (const radius of [90, 133, 177, 225]) {
      ctx.beginPath();
      ctx.arc(x + w - 28, y + h + 13, radius, 0, Math.PI * 2);
      ctx.strokeStyle = '#f9a29439';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  const labelColor = hero ? ivory : ink;
  const numColor = hero ? '#fff0e7' : red;
  const detail = Object.values(fields).find(item => item.attachTo === key);
  const amount = detail ? fieldValue(edition, detail) : null;
  const note = detail ? detail.note + ' · ' + amount.value + (amount.suffix ? ' ' + amount.suffix : '') : '';
  const label = displayedLabel(edition, field);

  if (row) {
    const valueWidth = w * .34;
    const size = h > 155 ? 73 : 62;
    const textX = x + valueWidth + 24;
    const labelBlock = textLayout(ctx, label, x + w - padX - textX, {
      size: h > 155 ? 29 : 27, min: 21, color: labelColor, maxHeight: h - 34,
    });
    tileValue(ctx, value, x + padX, y + (h - size) / 2, valueWidth - padX - 5, size, numColor);
    segment(ctx, x + valueWidth + 2, y + h * .22, x + valueWidth + 2, y + h * .78, '#e8d7cf', 2);
    labelBlock.draw(textX, y + (h - labelBlock.height) / 2);
    return;
  }

  const tall = h > 375 && w < 600;
  const labelSize = feature ? 39 : tall ? 35 : h < 186 ? 26 : 31;
  const labelBlock = textLayout(ctx, label, lineWidth, {
    size: labelSize, min: 22, color: labelColor, maxHeight: Math.min(tall ? 128 : 98, h * .49),
  });
  const noteBlock = textLayout(ctx, note, lineWidth, {
    size: tall ? 27 : 23, min: 19, color: hero ? '#f9d3c5' : muted, weight: 600,
    maxHeight: tall ? 101 : 73, leading: 1.21,
  });
  const noteHeight = noteBlock.height ? noteBlock.height + 11 : 0;
  const labelGap = feature ? 11 : 8;
  const maxSize = feature ? (w > 630 ? 146 : 130) : tall ? 123 : hero ? 106 : w > 530 ? 98 : 88;
  const size = Math.min(maxSize, Math.max(41, h - padY * 2 - labelBlock.height - labelGap - noteHeight));
  const pile = size + labelGap + labelBlock.height + noteHeight;
  const top = y + (h - pile) / 2;
  tileValue(ctx, value, x + padX, top, lineWidth, size, numColor);
  labelBlock.draw(x + padX, top + size + labelGap);
  noteBlock.draw(x + padX, top + size + labelGap + labelBlock.height + 11);
}

function grid(ctx, edition, keys, x, y, width, height, columns, options = {}) {
  const gap = 16;
  const rows = Math.ceil(keys.length / columns);
  const w = (width - gap * (columns - 1)) / columns;
  const h = (height - gap * (rows - 1)) / rows;
  keys.forEach((key, index) => tile(ctx, edition, key, x + (index % columns) * (w + gap),
    y + Math.floor(index / columns) * (h + gap), w, h, {
      hero: options.hero === index,
      row: options.row,
    }));
}

function groupTitle(ctx, x, y, w, label, detail = '') {
  const size = fitLine(ctx, label, w, 35, 800, -.3);
  line(ctx, label, x, y, size, 800, ink, -.3);
  if (detail) {
    line(ctx, detail, x, y + 44, 23, 600, muted, .2);
    return 82;
  }
  return 50;
}

function fiscalizacao(ctx, edition, format, x, y, w, h) {
  const small = ['cities', 'complaints', 'investigated', 'notices'];
  if (format === '169') {
    const lead = Math.round(w * .365);
    tile(ctx, edition, 'inspections', x, y, lead, h, { hero: true, feature: true });
    grid(ctx, edition, small, x + lead + 16, y, w - lead - 16, h, 2);
  } else {
    const lead = Math.round(h * .35);
    tile(ctx, edition, 'inspections', x, y, w, lead, { hero: true, feature: true });
    grid(ctx, edition, small, x, y + lead + 16, w, h - lead - 16, 2);
  }
}

function registro(ctx, edition, format, x, y, w, h) {
  const story = format === '916';
  const upper = Math.round(h * (story ? .42 : .49));
  grid(ctx, edition, ['professionals', 'companies'], x, y, w, upper, 2, { hero: 0 });
  grid(ctx, edition, ['specialties', 'credentials', 'requests'], x, y + upper + 16, w, h - upper - 16,
    story ? 1 : 3, { row: story });
}

function atendimento(ctx, edition, format, x, y, w, h) {
  grid(ctx, edition, ['calls', 'whatsapp', 'resolved', 'emails'], x, y, w, h, 2, { hero: 0 });
}

function etica(ctx, edition, format, x, y, w, h) {
  const conduct = ['judged', 'hearings', 'initiated'];
  const listening = ['received', 'answered', 'forwarded', 'responseTime'];
  const wide = format === '169';
  if (wide) {
    const left = Math.round(w * .42);
    const colX = x + left + 28;
    const right = w - left - 28;
    const heading = groupTitle(ctx, x, y, left, 'Ética e processos éticos');
    const other = groupTitle(ctx, colX, y, right, 'Ouvidoria', 'Escuta, encaminhamento e resposta.');
    grid(ctx, edition, conduct, x, y + other, left, h - other, 1, { row: true });
    grid(ctx, edition, listening, colX, y + other, right, h - Math.max(heading, other), 2);
  } else {
    const upper = Math.round(h * .36);
    const head = groupTitle(ctx, x, y, w, 'Ética e processos éticos');
    grid(ctx, edition, conduct, x, y + head, w, upper - head - 19, 3);
    const otherY = y + upper + 4;
    const other = groupTitle(ctx, x, otherY, w, 'Ouvidoria', 'Escuta, encaminhamento e resposta.');
    grid(ctx, edition, listening, x, otherY + other, w, h - upper - other - 4, 2);
  }
}

function educacao(ctx, edition, format, x, y, w, h) {
  const pep = ['pep', 'pepCertified'];
  const cuida = ['cuida', 'cuidaCertified'];
  const pepLabel = 'Programa de Educação Permanente (PEP)';
  if (format === '169') {
    const left = Math.round(w * .52);
    const colX = x + left + 28;
    const right = w - left - 28;
    const head = Math.max(
      groupTitle(ctx, x, y, left, pepLabel, edition.pepMode),
      groupTitle(ctx, colX, y, right, 'CUIDA', edition.cuidaMode),
    );
    grid(ctx, edition, pep, x, y + head, left, h - head, 2, { hero: 0 });
    grid(ctx, edition, cuida, colX, y + head, right, h - head, 2, { hero: 0 });
  } else {
    const upper = Math.round((h - 28) / 2);
    const head = groupTitle(ctx, x, y, w, pepLabel, edition.pepMode);
    grid(ctx, edition, pep, x, y + head, w, upper - head, 2, { hero: 0 });
    const lowerY = y + upper + 28;
    const other = groupTitle(ctx, x, lowerY, w, 'CUIDA', edition.cuidaMode);
    grid(ctx, edition, cuida, x, lowerY + other, w, h - upper - 28 - other, 2, { hero: 0 });
  }
}

function juridico(ctx, edition, format, x, y, w, h) {
  grid(ctx, edition, ['judicialProceedings', 'salaryFloorNotices', 'legalOpinions', 'noticesAndOfficialLetters'],
    x, y, w, h, 2, { hero: 0 });
}

const metricArt = { juridico, fiscalizacao, registro, atendimento, 'etica-ouvidoria': etica, educacao };

export function drawArtwork(canvas, format, cardIndex, edition, period, scale = 1) {
  const layout = layouts[format.key];
  const width = Math.round(format.width * scale);
  const height = Math.round(format.height * scale);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.setTransform(width / format.width, 0, 0, height / format.height, 0, 0);

  if (cardIndex === 0) {
    cover(ctx, format, layout, edition, period);
  } else if (cardIndex === cards.length - 1) {
    closing(ctx, format, layout, edition, period);
  } else {
    const card = cards[cardIndex];
    const y = metricsHeader(ctx, format, layout, card, period);
    const gap = 98;
    const contentHeight = layout.bottom - gap - y;
    metricArt[card.id](ctx, edition, format.key, layout.margin, y, format.width - layout.margin * 2, contentHeight);
    seriesFooter(ctx, format, layout, cardIndex);
  }
}
