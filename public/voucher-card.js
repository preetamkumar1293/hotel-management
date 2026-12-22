// Gift voucher card, drawn on a canvas so it can be downloaded as a PNG / shared on WhatsApp.
// Look & feel follows the Papppy Residency invitation: cream and gold, plum and maroon, script heading.
const VC = { W: 1800, H: 900, plum: '#4A1260', plum2: '#7A1B63', maroon: '#A31C57', gold: '#C99A1C', red: '#D32020' };
let vcAssets = null;
const vcImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Could not load ' + src)); i.src = src; });
async function vcLoad() {
  if (!vcAssets) {
    await Promise.all(['800 90px "Papppy Serif"', '700 90px "Papppy Serif"', 'italic 600 30px "Papppy Serif"', 'italic 400 30px "Papppy Serif"', '400 90px "Great Vibes"']
      .map(f => document.fonts.load(f, 'Aa₹0123456789'))).catch(() => { });
    vcAssets = { logo: await vcImg('/logo-card.png') };
  }
  return vcAssets;
}
function vcRR(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function vcGold(c, x0, y0, x1, y1) { const g = c.createLinearGradient(x0, y0, x1, y1); [[0, '#9C6F00'], [.22, '#F6D878'], [.45, '#C99A1C'], [.7, '#FFE9A6'], [1, '#A87800']].forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function vcText(c, t, x, y, font, fill, { align = 'center', ls = 0, shadow = null } = {}) {
  c.save(); c.font = font; c.textAlign = align; c.textBaseline = 'alphabetic'; if ('letterSpacing' in c) c.letterSpacing = ls + 'px';
  if (shadow) { c.fillStyle = shadow.color; c.fillText(t, x + shadow.dx, y + shadow.dy); }
  c.fillStyle = fill; c.fillText(t, x, y); c.restore();
}
const vcWidth = (c, t, font, ls = 0) => { c.save(); c.font = font; if ('letterSpacing' in c) c.letterSpacing = ls + 'px'; const w = c.measureText(t).width; c.restore(); return w; };
function vcOrnament(c, cx, y, w) {            // gold divider with a diamond in the middle, as on the invitation
  c.save(); c.strokeStyle = vcGold(c, cx - w / 2, 0, cx + w / 2, 0); c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(cx - w / 2, y); c.lineTo(cx - 26, y); c.moveTo(cx + 26, y); c.lineTo(cx + w / 2, y); c.stroke();
  c.fillStyle = vcGold(c, cx - 20, y - 12, cx + 20, y + 12);
  for (const dx of [-14, 0, 14]) { const s = dx === 0 ? 10 : 5; c.beginPath(); c.moveTo(cx + dx, y - s); c.lineTo(cx + dx + s, y); c.lineTo(cx + dx, y + s); c.lineTo(cx + dx - s, y); c.closePath(); c.fill(); }
  c.restore();
}
function vcCorner(c, x, y, sx, sy) {         // filigree in a corner
  c.save(); c.translate(x, y); c.scale(sx, sy); c.strokeStyle = vcGold(c, 0, 0, 130, 130); c.lineWidth = 3; c.lineCap = 'round';
  for (const [r, lw] of [[60, 3.5], [84, 2.5], [108, 2]]) { c.lineWidth = lw; c.beginPath(); c.arc(0, 0, r, 0, Math.PI / 2); c.stroke(); }
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(18, 118); c.bezierCurveTo(30, 70, 70, 30, 118, 18); c.stroke();
  c.beginPath(); c.moveTo(40, 112); c.bezierCurveTo(46, 84, 84, 46, 112, 40); c.stroke();
  c.fillStyle = vcGold(c, 0, 0, 130, 130);
  for (const [px, py, r] of [[118, 18, 7], [18, 118, 7], [60, 60, 9], [112, 40, 5], [40, 112, 5]]) { c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); }
  for (const a of [Math.PI / 8, Math.PI * 3 / 8]) { c.save(); c.translate(Math.cos(a) * 134, Math.sin(a) * 134); c.rotate(a); c.beginPath(); c.moveTo(0, -10); c.quadraticCurveTo(16, 0, 0, 10); c.quadraticCurveTo(-8, 0, 0, -10); c.fill(); c.restore(); }
  c.restore();
}
function vcSwoosh(c, W, H, flip) {            // plum / maroon band in the corner with a gold edge
  c.save(); if (flip) { c.translate(W, H); c.rotate(Math.PI); }
  const g = c.createLinearGradient(0, 0, 300, 190); g.addColorStop(0, '#3B0D4E'); g.addColorStop(.55, '#7A1B63'); g.addColorStop(1, '#A31C57');
  const path = () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(330, 0); c.bezierCurveTo(250, 46, 120, 100, 0, 215); c.closePath(); };
  path(); c.fillStyle = g; c.fill();
  c.strokeStyle = vcGold(c, 0, 0, 330, 215); c.lineWidth = 7; c.beginPath(); c.moveTo(330, 0); c.bezierCurveTo(250, 46, 120, 100, 0, 215); c.stroke();
  c.lineWidth = 2; c.globalAlpha = .8; c.beginPath(); c.moveTo(300, 0); c.bezierCurveTo(230, 36, 100, 86, 0, 180); c.stroke();
  c.restore();
}
function vcPill(c, x, y, w, h, label, value) {
  c.save(); c.shadowColor = 'rgba(120,80,0,.25)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
  vcRR(c, x, y, w, h, h / 2); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#FFFEF4'); g.addColorStop(1, '#FFEDAE'); c.fillStyle = g; c.fill(); c.restore();
  c.save(); vcRR(c, x, y, w, h, h / 2); c.strokeStyle = vcGold(c, x, y, x + w, y + h); c.lineWidth = 4; c.stroke(); c.restore();
  vcText(c, label, x + w / 2, y + 30, 'italic 600 24px "Papppy Serif"', VC.maroon, { ls: 1 });
  vcText(c, value, x + w / 2, y + h - 18, '700 36px "Papppy Serif"', VC.plum);
}
const vcDate = d => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const vcMoney = n => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const vcNum = n => String(+Number(n).toFixed(2));

async function renderVoucherCard(canvas, v, { stamp = '' } = {}) {
  const { logo } = await vcLoad();
  const barcode = await vcImg('/api/barcode.png?text=' + encodeURIComponent(v.code));
  const W = VC.W, H = VC.H; canvas.width = W; canvas.height = H; const c = canvas.getContext('2d');
  // background
  const bg = c.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#FFFCEB'); bg.addColorStop(.5, '#FFF3C4'); bg.addColorStop(1, '#FDE7A6'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
  const rg = c.createRadialGradient(W * .55, H * .45, 40, W * .55, H * .45, W * .6); rg.addColorStop(0, 'rgba(255,255,255,.75)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = rg; c.fillRect(0, 0, W, H);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) { const x = rnd() * W, y = rnd() * H, r = 10 + rnd() * 38; const g = c.createRadialGradient(x, y, 0, x, y, r); const gold = rnd() > .6; g.addColorStop(0, gold ? 'rgba(255,205,90,.28)' : 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  // everything inside the frame
  c.save(); vcRR(c, 14, 14, W - 28, H - 28, 38); c.clip();
  vcSwoosh(c, W, H, false); vcSwoosh(c, W, H, true);
  c.restore();
  vcCorner(c, 40, 40, 1, 1); vcCorner(c, W - 40, H - 40, -1, -1); vcCorner(c, W - 40, 40, -1, 1); vcCorner(c, 40, H - 40, 1, -1);
  c.save(); vcRR(c, 14, 14, W - 28, H - 28, 38); c.strokeStyle = vcGold(c, 0, 0, W, H); c.lineWidth = 12; c.stroke(); vcRR(c, 36, 36, W - 72, H - 72, 28); c.lineWidth = 2.5; c.stroke(); c.restore();

  // left column: logo + code
  const lw = 520, lh = lw * logo.height / logo.width, lx = 120, ly = 140;
  c.drawImage(logo, lx, ly, lw, lh);
  vcText(c, 'A Unit of Papppy Hospitalities', lx + lw / 2, ly + lh + 30, 'italic 600 24px "Papppy Serif"', VC.maroon, { ls: .5 });
  const px = 110, py = 584, pw = 540, ph = 238;
  c.save(); c.shadowColor = 'rgba(100,60,0,.25)'; c.shadowBlur = 16; c.shadowOffsetY = 5; vcRR(c, px, py, pw, ph, 26); c.fillStyle = 'rgba(255,255,255,.94)'; c.fill(); c.restore();
  c.save(); vcRR(c, px, py, pw, ph, 26); c.strokeStyle = vcGold(c, px, py, px + pw, py + ph); c.lineWidth = 4; c.stroke(); c.restore();
  vcText(c, 'VOUCHER CODE', px + pw / 2, py + 40, '700 22px "Papppy Serif"', VC.maroon, { ls: 5 });
  const bw = 440, bh = 82; c.drawImage(barcode, px + (pw - bw) / 2, py + 56, bw, bh);
  vcText(c, v.code, px + pw / 2, py + 186, '800 48px "Papppy Serif"', VC.plum, { ls: 5 });
  vcText(c, 'Please show this code at check-in', px + pw / 2, py + 222, 'italic 400 21px "Papppy Serif"', '#6B4A78');

  // right column
  const cx = 1210;
  const tg = c.createLinearGradient(0, 100, 0, 170); tg.addColorStop(0, '#5B1A78'); tg.addColorStop(1, '#3B0D4E');
  vcText(c, 'PAPPPY STAYS', cx, 168, '800 98px "Papppy Serif"', tg, { ls: 5, shadow: { color: 'rgba(255,255,255,.9)', dx: 2, dy: 3 } });
  const tag = [['The Convenience of an ', '#3B1A55'], ['Airbnb,', VC.red], [' The Standard of a ', '#3B1A55'], ['Hotel.', VC.red]]; const tf = 'italic 600 31px "Papppy Serif"';
  const tw = tag.reduce((s, [t]) => s + vcWidth(c, t, tf), 0); let tx = cx - tw / 2;
  for (const [t, col] of tag) { vcText(c, t, tx, 212, tf, col, { align: 'left' }); tx += vcWidth(c, t, tf); }
  vcOrnament(c, cx, 238, 760);
  const sg = c.createLinearGradient(cx - 330, 0, cx + 330, 0); sg.addColorStop(0, '#4A1260'); sg.addColorStop(.55, '#7A1B63'); sg.addColorStop(1, '#A31C57');
  vcText(c, 'Gift Voucher', cx, 396, '400 176px "Great Vibes"', sg, { shadow: { color: 'rgba(255,255,255,.8)', dx: 2, dy: 3 } });
  c.save(); c.strokeStyle = vcGold(c, cx - 330, 0, cx + 330, 0); c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 300, 418); c.quadraticCurveTo(cx, 438, cx + 300, 410); c.stroke(); c.restore();
  // the offer
  const pct = vcNum(v.percent) + '%', f1 = '800 160px "Papppy Serif"', f2 = '700 74px "Papppy Serif"';
  const w1 = vcWidth(c, pct, f1), w2 = vcWidth(c, 'OFF', f2, 3), tot = w1 + 24 + w2; let ox = cx - tot / 2;
  const og = c.createLinearGradient(0, 440, 0, 590); og.addColorStop(0, '#5B1A78'); og.addColorStop(1, '#3B0D4E');
  vcText(c, pct, ox, 574, f1, og, { align: 'left', shadow: { color: 'rgba(255,255,255,.9)', dx: 3, dy: 4 } });
  vcText(c, 'OFF', ox + w1 + 24, 574, f2, VC.maroon, { align: 'left', ls: 3, shadow: { color: 'rgba(255,255,255,.9)', dx: 2, dy: 3 } });
  const cap = `Up to ${vcMoney(v.max_discount)} off on your stay`, cf = '700 36px "Papppy Serif"', cw = vcWidth(c, cap, cf) + 90;
  c.save(); vcRR(c, cx - cw / 2, 600, cw, 66, 33); const cg = c.createLinearGradient(0, 600, 0, 666); cg.addColorStop(0, '#FFE9A0'); cg.addColorStop(.5, '#F3C54B'); cg.addColorStop(1, '#D9A21E'); c.fillStyle = cg; c.fill(); c.strokeStyle = '#8E1B5A'; c.lineWidth = 3; c.stroke(); c.restore();
  vcText(c, cap, cx, 646, cf, '#3B0D4E');
  // guest / validity pills
  const guest = (v.guest_name || '').trim() || 'Our Valued Guest';
  vcPill(c, cx - 505, 692, 490, 94, 'Gifted to', guest.length > 22 ? guest.slice(0, 21) + '…' : guest);
  vcPill(c, cx + 15, 692, 490, 94, 'Valid till', vcDate(v.expires_at));
  // footer
  vcText(c, v.property ? `Valid at ${v.property}` : 'Valid at all Papppy Stays properties', W / 2, 824, 'italic 600 26px "Papppy Serif"', VC.maroon);
  vcText(c, 'One-time use  ·  Applies to the room tariff  ·  Cannot be combined with other offers  ·  Not exchangeable for cash', W / 2, 852, 'italic 400 21px "Papppy Serif"', '#5B3A6B');
  if (stamp) {
    c.save(); c.translate(W / 2, H / 2); c.rotate(-0.2); c.globalAlpha = .6; c.font = '800 170px "Papppy Serif"'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.35)'; c.strokeStyle = stamp === 'REDEEMED' ? '#1B7F3B' : '#C0392B'; c.lineWidth = 14;
    const sw = c.measureText(stamp).width + 80; vcRR(c, -sw / 2, -140, sw, 220, 20); c.fill(); c.stroke(); c.fillStyle = c.strokeStyle; c.fillText(stamp, 0, 40); c.restore();
  }
  return canvas;
}
