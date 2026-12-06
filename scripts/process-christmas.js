const sharp = require('sharp');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/shrey/.gemini/antigravity/brain/4eb467ef-8576-4344-b0fa-8aac27d85186';
const OUT_DIR = path.join(__dirname, '..', 'public', 'images');

async function extractCleanAsset(inputPath, outPath, options) {
  const {
    maxWidth,
    bfsThreshold = 13,
    interiorHoleMaxLum = 0, // Only clear enclosed holes <= this lum (0 = don't touch interior)
    minComponentArea = 400, // Remove tiny isolated floor reflections/speckles
    cropTop = 0,
    cropBottom = 1,
    cropLeft = 0,
    cropRight = 1,
    bottomReflectionStrip = 0, // Fraction at very bottom to aggressively key reflections
  } = options;

  let pipeline = sharp(inputPath);
  const meta = await pipeline.metadata();

  const leftPx = Math.floor(meta.width * cropLeft);
  const topPx = Math.floor(meta.height * cropTop);
  const extractWidth = Math.floor(meta.width * cropRight) - leftPx;
  const extractHeight = Math.floor(meta.height * cropBottom) - topPx;

  if (cropTop > 0 || cropBottom < 1 || cropLeft > 0 || cropRight < 1) {
    pipeline = pipeline.extract({
      left: leftPx,
      top: topPx,
      width: extractWidth,
      height: extractHeight,
    });
  }

  const { data, info } = await pipeline
    .resize({ width: maxWidth, withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const total = w * h;

  const isBgPixel = (idx) => {
    const p = idx * 4;
    const y = Math.floor(idx / w);
    const lum = Math.max(data[p], data[p + 1], data[p + 2]);
    if (bottomReflectionStrip > 0 && y > h * (1 - bottomReflectionStrip)) {
      return lum <= Math.max(bfsThreshold, 38);
    }
    return lum <= bfsThreshold;
  };

  // 1. BFS flood fill from all 4 borders
  const isTransparent = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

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
    const x = cur % w;
    const y = (cur - x) / w;
    if (x > 0 && !isTransparent[cur - 1] && isBgPixel(cur - 1)) { isTransparent[cur - 1] = 1; queue[tail++] = cur - 1; }
    if (x < w - 1 && !isTransparent[cur + 1] && isBgPixel(cur + 1)) { isTransparent[cur + 1] = 1; queue[tail++] = cur + 1; }
    if (y > 0 && !isTransparent[cur - w] && isBgPixel(cur - w)) { isTransparent[cur - w] = 1; queue[tail++] = cur - w; }
    if (y < h - 1 && !isTransparent[cur + w] && isBgPixel(cur + w)) { isTransparent[cur + w] = 1; queue[tail++] = cur + w; }
  }

  // 2. Clear enclosed ultra-black sky pockets (like inside antlers/reins) if configured
  if (interiorHoleMaxLum > 0) {
    for (let i = 0; i < total; i++) {
      if (!isTransparent[i]) {
        const p = i * 4;
        const lum = Math.max(data[p], data[p + 1], data[p + 2]);
        if (lum <= interiorHoleMaxLum) {
          isTransparent[i] = 1;
        }
      }
    }
  }

  // 3. Remove small disconnected foreground islands (floor reflections / stray specks)
  const visitedComp = new Uint8Array(total);
  const compQueue = new Int32Array(total);
  for (let i = 0; i < total; i++) {
    if (!isTransparent[i] && !visitedComp[i]) {
      let cHead = 0;
      let cTail = 0;
      visitedComp[i] = 1;
      compQueue[cTail++] = i;
      while (cHead < cTail) {
        const cur = compQueue[cHead++];
        const x = cur % w;
        const y = (cur - x) / w;
        const neighbors = [
          x > 0 ? cur - 1 : -1,
          x < w - 1 ? cur + 1 : -1,
          y > 0 ? cur - w : -1,
          y < h - 1 ? cur + w : -1,
        ];
        for (const n of neighbors) {
          if (n >= 0 && !isTransparent[n] && !visitedComp[n]) {
            visitedComp[n] = 1;
            compQueue[cTail++] = n;
          }
        }
      }
      if (cTail < minComponentArea) {
        for (let k = 0; k < cTail; k++) {
          isTransparent[compQueue[k]] = 1;
        }
      }
    }
  }

  // 4. Write clean RGBA with gentle 1px-2px border feathering
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const p = idx * 4;
      if (isTransparent[idx]) {
        data[p] = 0;
        data[p + 1] = 0;
        data[p + 2] = 0;
        data[p + 3] = 0;
      } else {
        // Check 1px / 2px neighbor transparency for smooth anti-aliased edge
        let bgNeighbors = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
              if (isTransparent[ny * w + nx]) bgNeighbors++;
            }
          }
        }
        if (bgNeighbors > 0) {
          const lum = Math.max(data[p], data[p + 1], data[p + 2]);
          const lumAlpha = Math.min(1, Math.max(0.25, lum / 28));
          const edgeAlpha = Math.max(0.35, 1 - bgNeighbors * 0.1);
          data[p + 3] = Math.round(255 * Math.min(lumAlpha, edgeAlpha));
        } else {
          data[p + 3] = 255;
        }
      }
    }
  }

  await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .trim({ threshold: 4 })
    .webp({ quality: 92, alphaQuality: 95 })
    .toFile(outPath);

  const outMeta = await sharp(outPath).metadata();
  console.log(`Clean ${path.basename(outPath)}: ${outMeta.width}x${outMeta.height} (${outMeta.channels}ch)`);
}

async function main() {
  await extractCleanAsset(
    path.join(ARTIFACT_DIR, 'raw_christmas_tree_1796398206596.jpg'),
    path.join(OUT_DIR, 'realistic-christmas-tree.webp'),
    {
      maxWidth: 640,
      bfsThreshold: 14,
      interiorHoleMaxLum: 6,
      minComponentArea: 500,
      cropTop: 0.03,
      cropBottom: 0.92,
    }
  );

  await extractCleanAsset(
    path.join(ARTIFACT_DIR, 'raw_christmas_gifts_1796398210030.jpg'),
    path.join(OUT_DIR, 'realistic-christmas-gifts.webp'),
    {
      maxWidth: 640,
      bfsThreshold: 8,
      interiorHoleMaxLum: 0, // Preserve deep velvet dark corners!
      minComponentArea: 1800,
      cropTop: 0.28,
      cropBottom: 0.73,
      cropLeft: 0.07,
      cropRight: 0.94,
      bottomReflectionStrip: 0,
    }
  );

  await extractCleanAsset(
    path.join(ARTIFACT_DIR, 'raw_santa_sleigh_1796398212791.jpg'),
    path.join(OUT_DIR, 'realistic-santa-sleigh.webp'),
    {
      maxWidth: 960,
      bfsThreshold: 24,
      interiorHoleMaxLum: 16,
      minComponentArea: 700,
      cropTop: 0.16,
      cropBottom: 0.78,
    }
  );

  await extractCleanAsset(
    path.join(ARTIFACT_DIR, 'santa_claus_night_studio_1796400212243.jpg'),
    path.join(OUT_DIR, 'realistic-santa-standing.webp'),
    {
      maxWidth: 540,
      bfsThreshold: 14,
      interiorHoleMaxLum: 4, // Preserves dark boots & belt while clearing pure black enclosed gaps
      minComponentArea: 600,
      cropTop: 0.05,
      cropBottom: 0.96,
      cropLeft: 0.12,
      cropRight: 0.88,
    }
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
