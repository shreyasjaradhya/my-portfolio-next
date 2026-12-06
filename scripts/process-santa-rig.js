const sharp = require('sharp');
const path = require('path');

const SRC = 'C:/Users/shrey/.gemini/antigravity/brain/4eb467ef-8576-4344-b0fa-8aac27d85186/santa_walking_left_wave_v2_1796400976421.jpg';
const OUT_DIR = path.join(__dirname, '..', 'public', 'images');

async function buildSantaRig() {
  const { data, info } = await sharp(SRC)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;  // 896
  const h = info.height; // 1200
  const total = w * h;

  // 1. Cleanly remove ONLY pure #000000 backdrop (lum <= 5) so dark leather boots stay 100% intact!
  const isBgPixel = (idx) => {
    const p = idx * 4;
    return Math.max(data[p], data[p + 1], data[p + 2]) <= 5;
  };

  const isTransparent = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0, tail = 0;

  for (let x = 0; x < w; x++) {
    if (!isTransparent[x] && isBgPixel(x)) { isTransparent[x] = 1; queue[tail++] = x; }
    const b = (h - 1) * w + x;
    if (!isTransparent[b] && isBgPixel(b)) { isTransparent[b] = 1; queue[tail++] = b; }
  }
  for (let y = 1; y < h - 1; y++) {
    const l = y * w;
    if (!isTransparent[l] && isBgPixel(l)) { isTransparent[l] = 1; queue[tail++] = l; }
    const r = y * w + (w - 1);
    if (!isTransparent[r] && isBgPixel(r)) { isTransparent[r] = 1; queue[tail++] = r; }
  }

  while (head < tail) {
    const cur = queue[head++];
    const x = cur % w, y = (cur - x) / w;
    if (x > 0 && !isTransparent[cur - 1] && isBgPixel(cur - 1)) { isTransparent[cur - 1] = 1; queue[tail++] = cur - 1; }
    if (x < w - 1 && !isTransparent[cur + 1] && isBgPixel(cur + 1)) { isTransparent[cur + 1] = 1; queue[tail++] = cur + 1; }
    if (y > 0 && !isTransparent[cur - w] && isBgPixel(cur - w)) { isTransparent[cur - w] = 1; queue[tail++] = cur - w; }
    if (y < h - 1 && !isTransparent[cur + w] && isBgPixel(cur + w)) { isTransparent[cur + w] = 1; queue[tail++] = cur + w; }
  }

  // Span-fill interior boot silhouettes (y >= 900) so shaded dark leather stays 100% solid
  for (let y = 900; y < h; y++) {
    const splitX = Math.round(445 + (y - 750) * 0.12);
    for (const [xStart, xEnd] of [[0, splitX], [splitX, w]]) {
      let minX = -1, maxX = -1;
      for (let x = xStart; x < xEnd; x++) {
        if (!isTransparent[y * w + x]) {
          if (minX === -1) minX = x;
          maxX = x;
        }
      }
      if (minX !== -1 && maxX - minX > 6) {
        for (let x = minX; x <= maxX; x++) {
          isTransparent[y * w + x] = 0;
        }
      }
    }
  }
  // Vertical 2px morphological closing on boots so zero horizontal 1px scanline gaps remain
  for (let y = 900; y < h - 2; y++) {
    for (let x = 150; x < 750; x++) {
      const idx = y * w + x;
      if (isTransparent[idx] && !isTransparent[idx - w] && (!isTransparent[idx + w] || !isTransparent[idx + w * 2])) {
        isTransparent[idx] = 0;
      }
    }
  }

  // Soften exterior borders while preserving all interior dark leather boots & trousers
  const baseRGBA = Buffer.alloc(total * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const p = idx * 4;
      const lum = Math.max(data[p], data[p + 1], data[p + 2]);
      if (isTransparent[idx]) {
        continue;
      }
      let bgNeighbors = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && nx < w && ny >= 0 && ny < h && isTransparent[ny * w + nx]) bgNeighbors++;
        }
      }
      baseRGBA[p] = data[p];
      baseRGBA[p + 1] = data[p + 1];
      baseRGBA[p + 2] = data[p + 2];
      baseRGBA[p + 3] = bgNeighbors > 0
        ? Math.round(255 * Math.min(1, Math.max(0.32, lum / 18)) * Math.max(0.45, 1 - bgNeighbors * 0.08))
        : 255;
    }
  }

  // Joint parameters in 896x1200 space:
  // Elbow pivot: (256, 362)
  // Cut plane normal pointing upper-left along forearm: (-0.70, -0.71)
  // So distFromElbowAlongArm > 0 is forearm/hand; < 0 is upper sleeve/torso.
  const elbowX = 256;
  const elbowY = 362;
  const nx = -0.70;
  const ny = -0.71;

  // Prepare 4 unified-canvas buffers (same 896x1200 -> scaled to 448x600 for subpixel lock)
  const torsoBuf = Buffer.alloc(total * 4);
  const armBuf = Buffer.alloc(total * 4);
  const legFrontBuf = Buffer.alloc(total * 4);
  const legBackBuf = Buffer.alloc(total * 4);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const p = idx * 4;
      const alpha = baseRGBA[p + 3];
      if (alpha === 0) continue;

      const r = baseRGBA[p];
      const g = baseRGBA[p + 1];
      const b = baseRGBA[p + 2];
      const lum = Math.max(r, g, b);

      // Distance along forearm direction from elbow center
      const dArm = (x - elbowX) * nx + (y - elbowY) * ny;
      const inUpperLeftQuadrant = x < 312 && y < 415;

      // 1) Waving Arm layer (upper-left forearm + hand + feathered elbow sleeve overlap)
      if (inUpperLeftQuadrant && dArm > -18) {
        const feather = dArm < 10 ? Math.max(0, Math.min(1, (dArm + 18) / 28)) : 1;
        armBuf[p] = r;
        armBuf[p + 1] = g;
        armBuf[p + 2] = b;
        armBuf[p + 3] = Math.round(alpha * feather);
      }

      // 2) Coat bottom hem line (~752..768 depending on x) separating Torso from Legs
      // White fur coat edge stays on torso; legs start slightly tucked up at y = 720
      const coatBottomY = 748 + (x - 420) * 0.04;

      // Is this pixel part of torso? (above coatBottomY, and NOT out on the waving hand/cuff)
      const isOutOnWavingArm = inUpperLeftQuadrant && dArm > 14;
      if (y <= coatBottomY + 12 && !isOutOnWavingArm) {
        let tAlpha = alpha;
        // Softly keep white fur down to +12px, fade out dark crimson below coatBottomY
        if (y > coatBottomY && lum < 120) {
          tAlpha = Math.round(alpha * Math.max(0, 1 - (y - coatBottomY) / 10));
        }
        // Softly feather elbow sleeve stub so arm pivots over smoothly
        if (inUpperLeftQuadrant && dArm > -4) {
          tAlpha = Math.round(tAlpha * Math.max(0, 1 - (dArm + 4) / 18));
        }
        if (tAlpha > 0) {
          torsoBuf[p] = r;
          torsoBuf[p + 1] = g;
          torsoBuf[p + 2] = b;
          torsoBuf[p + 3] = tAlpha;
        }
      }

      // 3) Legs (below y = 744, tucked cleanly behind torso coat hem without duplicating fur)
      if (y >= 744) {
        const topFade = y < 758 ? (y - 744) / 14 : 1;
        const legAlpha = Math.round(alpha * topFade);
        // Clean diagonal split following the gap between thighs
        const splitX = 448 + (y - 750) * 0.12;
        if (x < splitX) {
          legFrontBuf[p] = r;
          legFrontBuf[p + 1] = g;
          legFrontBuf[p + 2] = b;
          legFrontBuf[p + 3] = legAlpha;
        } else {
          legBackBuf[p] = r;
          legBackBuf[p + 1] = g;
          legBackBuf[p + 2] = b;
          legBackBuf[p + 3] = legAlpha;
        }
      }
    }
  }

  const savePart = async (buf, fileName) => {
    const outPath = path.join(OUT_DIR, fileName);
    await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
      .resize(448, 600)
      .webp({ quality: 92, alphaQuality: 95 })
      .toFile(outPath);
    console.log('Saved', fileName);
  };

  await Promise.all([
    savePart(torsoBuf, 'santa-rig-torso.webp'),
    savePart(armBuf, 'santa-rig-arm.webp'),
    savePart(legFrontBuf, 'santa-rig-leg-front.webp'),
    savePart(legBackBuf, 'santa-rig-leg-back.webp'),
  ]);
}

buildSantaRig().catch((e) => {
  console.error(e);
  process.exit(1);
});
