// Draws a decoded frame into a destination box of any aspect ratio. When the
// box matches the source's 16:9 aspect (docked/contain waypoints) this is a
// plain fill with no crop. When it doesn't (full-screen/cover waypoints on a
// non-16:9 viewport) it crops only as much as needed, biased per
// CONFIG.coverCropAnchorY so the exploded parts near the top survive.
import { CONFIG } from "./config";

export function drawFrame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  destW: number,
  destH: number
) {
  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;
  if (!imgW || !imgH || destW <= 0 || destH <= 0) return;

  const destAspect = destW / destH;
  const srcAspect = imgW / imgH;

  let sx = 0;
  let sy = 0;
  let sw = imgW;
  let sh = imgH;

  if (Math.abs(destAspect - srcAspect) > 0.001) {
    if (destAspect > srcAspect) {
      // Destination is relatively wider/shorter than the source: crop top/bottom.
      sh = imgW / destAspect;
      sy = (imgH - sh) * CONFIG.coverCropAnchorY;
    } else {
      // Destination is relatively narrower/taller than the source: crop left/right.
      sw = imgH * destAspect;
      sx = (imgW - sw) / 2;
    }
  }

  ctx.clearRect(0, 0, destW, destH);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, destW, destH);
}
