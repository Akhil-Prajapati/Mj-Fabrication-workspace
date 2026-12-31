#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const targets = [
  {
    file: "public/assets/hero/mj-industrial-shed.webp",
    quality: 82,
    label: "Homepage LCP hero",
  },
  {
    file: "public/assets/services/mj-custom-steel-channels.webp",
    quality: 82,
    label: "Homepage service image",
  },
];

const root = process.cwd();
const backupRoot = path.resolve(root, "../.image-optimization-backups");

async function optimize({ file, quality, label }) {
  const absolutePath = path.resolve(root, file);
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`Missing required image: ${file}`);
  }

  const original = fs.readFileSync(absolutePath);
  const originalMeta = await sharp(original).metadata();
  if (originalMeta.format !== "webp") {
    throw new Error(`${file} is ${originalMeta.format}, expected WebP`);
  }

  const optimized = await sharp(original)
    .webp({ quality, effort: 6, smartSubsample: true })
    .toBuffer();

  const optimizedMeta = await sharp(optimized).metadata();
  if (
    optimizedMeta.width !== originalMeta.width ||
    optimizedMeta.height !== originalMeta.height
  ) {
    throw new Error(`Dimensions changed unexpectedly for ${file}`);
  }

  if (optimized.length >= original.length) {
    console.log(`SKIP ${label}: optimized file is not smaller`);
    return { before: original.length, after: original.length, changed: false };
  }

  fs.mkdirSync(backupRoot, { recursive: true });
  const backupPath = path.join(backupRoot, path.basename(file));
  if (!fs.existsSync(backupPath)) {
    fs.writeFileSync(backupPath, original);
  }

  const temporaryPath = `${absolutePath}.optimized.tmp`;
  fs.writeFileSync(temporaryPath, optimized);
  fs.renameSync(temporaryPath, absolutePath);

  const saved = original.length - optimized.length;
  const percent = ((saved / original.length) * 100).toFixed(1);
  console.log(
    `OPTIMIZED ${label}: ${(original.length / 1024).toFixed(1)} KB → ${(optimized.length / 1024).toFixed(1)} KB (${percent}% smaller); ${originalMeta.width}×${originalMeta.height} preserved`
  );

  return { before: original.length, after: optimized.length, changed: true };
}

async function main() {
  let before = 0;
  let after = 0;
  for (const target of targets) {
    const result = await optimize(target);
    before += result.before;
    after += result.after;
  }

  const saved = before - after;
  console.log(
    `TOTAL: ${(before / 1024).toFixed(1)} KB → ${(after / 1024).toFixed(1)} KB; saved ${(saved / 1024).toFixed(1)} KB`
  );
  console.log(`Original backups: ${backupRoot}`);
}

main().catch((error) => {
  console.error("Critical image optimization failed:", error);
  process.exit(1);
});
