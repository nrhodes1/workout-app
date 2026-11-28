// Builds every app icon from "app icon.png" in the project root. Run with: npm run icons
//
// iOS fills transparent pixels with black, so each icon is composited onto solid white. The artwork is
// scaled down and centered so nothing sits in the rounded corners iOS (or Android) cuts off.
import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const SOURCE = 'app icon.png';
const src = PNG.sync.read(readFileSync(SOURCE));

/** Area-averaging resize (good quality for downscaling), RGBA in and out. */
function resize(img, nw, nh) {
  const out = new PNG({ width: nw, height: nh });
  const sx = img.width / nw;
  const sy = img.height / nh;
  for (let y = 0; y < nh; y++) {
    for (let x = 0; x < nw; x++) {
      const x0 = x * sx, x1 = (x + 1) * sx, y0 = y * sy, y1 = (y + 1) * sy;
      let r = 0, g = 0, b = 0, a = 0, wsum = 0;
      for (let yy = Math.floor(y0); yy < Math.ceil(y1); yy++) {
        const wy = Math.min(yy + 1, y1) - Math.max(yy, y0);
        for (let xx = Math.floor(x0); xx < Math.ceil(x1); xx++) {
          const w = wy * (Math.min(xx + 1, x1) - Math.max(xx, x0));
          const i = (Math.min(yy, img.height - 1) * img.width + Math.min(xx, img.width - 1)) * 4;
          const al = img.data[i + 3] / 255;
          r += img.data[i] * al * w; g += img.data[i + 1] * al * w; b += img.data[i + 2] * al * w; a += al * w; wsum += w;
        }
      }
      const o = (y * nw + x) * 4;
      out.data[o] = a ? r / a : 255; out.data[o + 1] = a ? g / a : 255; out.data[o + 2] = a ? b / a : 255;
      out.data[o + 3] = Math.round((a / wsum) * 255);
    }
  }
  return out;
}

/** A size x size icon: white square with the artwork scaled to `fill` of the width, centered. */
function icon(size, fill) {
  const inner = Math.round(size * fill);
  const art = resize(src, inner, inner);
  const out = new PNG({ width: size, height: size });
  out.data.fill(255); // opaque white
  const off = Math.floor((size - inner) / 2);
  for (let y = 0; y < inner; y++) {
    for (let x = 0; x < inner; x++) {
      const i = (y * inner + x) * 4;
      const a = art.data[i + 3] / 255;
      const o = ((y + off) * size + (x + off)) * 4;
      // The source background is 254, not 255, which shows as a faint box on the white padding. Snap near-white to pure white.
      const min = Math.min(art.data[i], art.data[i + 1], art.data[i + 2]);
      const snap = Math.min(1, Math.max(0, (min - 244) / 8));
      for (let c = 0; c < 3; c++) {
        const v = art.data[i + c] + (255 - art.data[i + c]) * snap;
        out.data[o + c] = Math.round(v * a + 255 * (1 - a));
      }
      out.data[o + 3] = 255;
    }
  }
  return PNG.sync.write(out);
}

const files = [
  ['public/apple-touch-icon.png', 180, 0.86], // iPhone/iPad home screen
  ['public/icon-192.png', 192, 0.9],
  ['public/icon-512.png', 512, 0.9],
  ['public/icon-maskable-512.png', 512, 0.66], // Android crops to a circle or squircle, so keep to the safe zone
];
for (const [path, size, fill] of files) {
  writeFileSync(path, icon(size, fill));
  console.log(`${path} ${size}x${size}`);
}
