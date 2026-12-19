#!/usr/bin/env node
/**
 * MJ Fabrication — Approved Asset WebP Optimizer
 * Converts approved raw candidate images into crisp, sized WebP files
 * under frontend/public/assets/ without distorting aspect ratios.
 * Usage: node optimize-assets.cjs <srcFile> <destRelPath> <maxWidth> [quality]
 */
const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === "--batch") {
    const manifestPath = args[1];
    const items = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    for (const item of items) {
      await convertOne(item.src, item.dest, item.maxWidth, item.quality || 82, item.fitRatio);
    }
    return;
  }
  const [src, dest, maxWidthStr, qualityStr, fitRatio] = args;
  if (!src || !dest) {
    console.error("Usage: node optimize-assets.cjs <src> <destRelPath> [maxWidth] [quality] [fitRatio]");
    process.exit(1);
  }
  await convertOne(src, dest, Number(maxWidthStr || 1440), Number(qualityStr || 82), fitRatio);
}

async function convertOne(src, destRel, maxWidth, quality, fitRatio) {
  const absSrc = path.resolve(src);
  const absDest = path.resolve(__dirname, "../public/assets", destRel);
  fs.mkdirSync(path.dirname(absDest), { recursive: true });

  let pipeline = sharp(absSrc).rotate();
  const meta = await pipeline.metadata();

  // Optional gentle center crop using extract() so subsequent resize() never overwrites it
  if (fitRatio) {
    const [rw, rh] = fitRatio.split(":").map(Number);
    const targetRatio = rw / rh;
    const srcRatio = meta.width / meta.height;
    if (Math.abs(srcRatio - targetRatio) > 0.03) {
      let cw = meta.width;
      let ch = meta.height;
      let left = 0;
      let top = 0;
      if (srcRatio > targetRatio) {
        cw = Math.round(meta.height * targetRatio);
        left = Math.round((meta.width - cw) / 2);
      } else {
        ch = Math.round(meta.width / targetRatio);
        top = Math.round((meta.height - ch) / 2);
      }
      pipeline = pipeline.extract({ left, top, width: cw, height: ch });
    }
  }

  const outBuf = await pipeline
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality, effort: 6, smartSubsample: true })
    .toBuffer();

  fs.writeFileSync(absDest, outBuf);
  const outMeta = await sharp(outBuf).metadata();
  const kb = (outBuf.length / 1024).toFixed(1);
  console.log(`OK  ${destRel}  ${outMeta.width}x${outMeta.height}  ratio=${(outMeta.width / outMeta.height).toFixed(2)}  ${kb}KB`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
