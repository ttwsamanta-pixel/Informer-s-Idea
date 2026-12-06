import { create } from 'qrcode';

export const defaultQRDesign = {
  shape: 'square',
  eye: 'square',
  pupil: 'square',
  eyeColor: '#11132b',
  pupilColor: '#11132b',
  gradient: false,
  secondColor: '#6236ff',
  transparent: false,
  frame: 'none',
  frameColor: '#6236ff',
  caption: 'SCAN ME',
  logo: '',
  logoSize: 16,
  logoBackground: true,
};
export type QRDesign = typeof defaultQRDesign;
const escape = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&apos;',
      })[c]!,
  );

export function renderQR(
  payload: string,
  settings: {
    size: number;
    foreground: string;
    background: string;
    correction: 'L' | 'M' | 'Q' | 'H';
  },
  d: QRDesign,
  maskPattern?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7,
) {
  const { modules } = create(payload, {
    errorCorrectionLevel: d.logo ? 'H' : settings.correction,
    maskPattern,
  });
  const n = modules.size;
  const framed = d.frame !== 'none';
  const inset = framed ? 7 : 4;
  const span = n + inset * 2;
  const captionHeight = d.frame === 'label' ? 8 : 0;
  const height = span + captionHeight;
  // A square export, including frames, always retains a four-module quiet zone.
  const offsetY = captionHeight / 2;
  const total = height;
  const x0 = inset + offsetY;
  const shape = (
    x: number,
    y: number,
    size: number,
    kind: string,
    fill: string,
  ) =>
    kind === 'dots'
      ? `<circle cx="${x + size / 2}" cy="${y + size / 2}" r="${size / 2}" fill="${fill}"/>`
      : `<rect shape-rendering="${kind === 'square' ? 'crispEdges' : 'geometricPrecision'}" x="${x}" y="${y}" width="${size}" height="${size}" rx="${kind === 'rounded' ? size * 0.23 : 0}" fill="${fill}"/>`;
  let body = `<defs><linearGradient id="ink" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${total}" y2="${total}"><stop stop-color="${settings.foreground}"/><stop offset="1" stop-color="${d.secondColor}"/></linearGradient></defs>`;
  const bg = d.transparent ? 'none' : settings.background;
  body += `<rect width="${total}" height="${total}" fill="${bg}"/>`;
  if (framed)
    body += `<rect x="${offsetY + 1}" y="1" width="${span - 2}" height="${height - 2}" rx="${d.frame === 'rounded' ? 4 : 1}" fill="none" stroke="${d.frameColor}" stroke-width=".8"/>`;
  if (captionHeight)
    body += `<text x="${total / 2}" y="${height - 2.5}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="3.2" fill="${d.frameColor}">${escape(d.caption.slice(0, 32))}</text>`;
  const eyes = [
    [0, 0],
    [n - 7, 0],
    [0, n - 7],
  ];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (
        !modules.get(y, x) ||
        eyes.some(([ex, ey]) => x >= ex && x < ex + 7 && y >= ey && y < ey + 7)
      )
        continue;
      body += shape(
        x + x0,
        y + inset,
        1,
        modules.isReserved(y, x) ? 'square' : d.shape,
        d.gradient ? 'url(#ink)' : settings.foreground,
      );
    }
  for (const [ex, ey] of eyes) {
    const x = ex + x0,
      y = ey + inset;
    // Stroke the finder ring so the centre stays transparent.
    const radius = d.eye === 'rounded' ? 0.8 : 0;
    body += `<rect shape-rendering="${d.eye === 'square' ? 'crispEdges' : 'geometricPrecision'}" x="${x + 0.5}" y="${y + 0.5}" width="6" height="6" rx="${radius}" fill="none" stroke="${d.eyeColor}" stroke-width="1"/>`;
    body += shape(x + 2, y + 2, 3, d.pupil, d.pupilColor);
  }
  if (d.logo && /^data:image\/(png|jpeg|webp);base64,/.test(d.logo)) {
    const size = (n * Math.min(20, Math.max(10, d.logoSize))) / 100;
    const x = x0 + (n - size) / 2,
      y = inset + (n - size) / 2;
    if (d.logoBackground)
      body += `<rect x="${x - 0.6}" y="${y - 0.6}" width="${size + 1.2}" height="${size + 1.2}" rx=".6" fill="white"/>`;
    body += `<image href="${d.logo}" x="${x}" y="${y}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet"/>`;
    for (let row = 0; row < n; row++)
      for (let col = 0; col < n; col++) {
        if (
          modules.isReserved(row, col) &&
          col + x0 + 1 > x - 0.6 &&
          col + x0 < x + size + 0.6 &&
          row + inset + 1 > y - 0.6 &&
          row + inset < y + size + 0.6
        ) {
          body += shape(
            col + x0,
            row + inset,
            1,
            'square',
            modules.get(row, col) ? settings.foreground : settings.background,
          );
        }
      }
  }
  const scale = Math.max(1, Math.floor(settings.size / total));
  const padding = Math.floor((settings.size - total * scale) / 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${settings.size}" height="${settings.size}" viewBox="0 0 ${settings.size} ${settings.size}"><rect width="100%" height="100%" fill="${bg}"/><g transform="translate(${padding} ${padding}) scale(${scale})">${body}</g></svg>`;
}

export async function qrRaster(
  svg: string,
  size: number,
  format: 'png' | 'jpeg' = 'png',
) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    if (format === 'jpeg') {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, size, size);
    }
    ctx.drawImage(img, 0, 0, size, size);
    return canvas.toDataURL(`image/${format}`, 1);
  } finally {
    URL.revokeObjectURL(url);
  }
}
