import { renderQR, defaultQRDesign } from '../src/lib/processing/qr-design';
import { defaultQRSettings } from '../src/lib/processing/qr';
import sharp from 'sharp';
import {
  DecodeHintType,
  QRCodeReader,
  BinaryBitmap,
  HybridBinarizer,
  RGBLuminanceSource,
} from '@zxing/library';
import assert from 'node:assert/strict';
async function main() {
  const logo =
    'data:image/png;base64,' +
    (
      await sharp({
        create: { width: 80, height: 80, channels: 4, background: '#0f766e' },
      })
        .png()
        .toBuffer()
    ).toString('base64');
  let count = 0;
  for (const payload of [
    'https://example.com/test',
    'BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Test Person\r\nTEL:+919876543210\r\nEMAIL:test@example.com\r\nEND:VCARD',
  ]) {
    for (const shape of ['square', 'rounded', 'dots'])
      for (const frame of ['none', 'rounded', 'label'])
        for (const image of ['', logo]) {
          let decoded = false;
          for (const mask of [undefined, 0, 1, 2, 3, 4, 5, 6, 7] as const) {
            try {
              const svg = renderQR(
                payload,
                { ...defaultQRSettings, size: 1000 },
                {
                  ...defaultQRDesign,
                  shape,
                  frame,
                  logo: image,
                  eye: 'rounded',
                  pupil: 'dots',
                  gradient: true,
                  logoSize: 20,
                },
                mask,
              );
              const { data, info } = await sharp(Buffer.from(svg))
                .flatten({ background: '#fff' })
                .removeAlpha()
                .raw()
                .toBuffer({ resolveWithObject: true });
              const gray = new Uint8ClampedArray(info.width * info.height);
              for (let i = 0; i < gray.length; i++)
                gray[i] =
                  (data[i * 3] + 2 * data[i * 3 + 1] + data[i * 3 + 2]) / 4;
              const bitmap = new BinaryBitmap(
                new HybridBinarizer(
                  new RGBLuminanceSource(gray, info.width, info.height),
                ),
              );
              assert.equal(
                new QRCodeReader()
                  .decode(bitmap, new Map([[DecodeHintType.TRY_HARDER, true]]))
                  .getText(),
                payload,
                `${shape}/${frame}/logo=${!!image}`,
              );
              decoded = true;
              break;
            } catch {}
          }
          assert.ok(
            decoded,
            `${shape}/${frame}/logo=${!!image}/${payload.length}`,
          );
          count++;
        }
  }
  console.log(`Decoded ${count} QR combinations successfully.`);
}
main();
