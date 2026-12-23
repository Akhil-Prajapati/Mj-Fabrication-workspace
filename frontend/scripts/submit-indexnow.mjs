import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, "..", "public");
const sitemapPath = path.join(publicDir, "sitemap.xml");

const HOST = "mjfabrication.in";
const INDEXNOW_KEY = "80942ccf5b882d8c2da86ce095e3e526";
const keyFilePath = path.join(publicDir, `${INDEXNOW_KEY}.txt`);

const isDryRun = process.argv.includes("--dry-run");

if (!fs.existsSync(keyFilePath)) {
  throw new Error(`IndexNow key file missing: ${keyFilePath}`);
}

const fileKey = fs.readFileSync(keyFilePath, "utf8").trim();
if (fileKey !== INDEXNOW_KEY) {
  throw new Error("IndexNow key file content does not match INDEXNOW_KEY.");
}

if (!fs.existsSync(sitemapPath)) {
  throw new Error(`Sitemap not found: ${sitemapPath}`);
}

const sitemapXml = fs.readFileSync(sitemapPath, "utf8");
const urlList = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((match) => match[1].trim())
  .filter((url) => url.startsWith(`https://${HOST}/`));

if (urlList.length === 0) {
  throw new Error(`No URLs for https://${HOST}/ found in sitemap.xml.`);
}

const payload = {
  host: HOST,
  key: INDEXNOW_KEY,
  keyLocation: `https://${HOST}/${INDEXNOW_KEY}.txt`,
  urlList,
};

if (isDryRun) {
  console.log("Dry run — IndexNow payload:");
  console.log(JSON.stringify(payload, null, 2));
  process.exit(0);
}

console.log(`Submitting ${urlList.length} URLs to IndexNow for ${HOST}...`);

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: {
    "Content-Type": "application/json; charset=utf-8",
  },
  body: JSON.stringify(payload),
});

const responseText = await response.text();
if (response.ok || response.status === 202) {
  console.log(`IndexNow accepted (${response.status}).`);
} else {
  console.error(`IndexNow failed (${response.status}): ${responseText}`);
  console.error(
    `Make sure https://${HOST}/${INDEXNOW_KEY}.txt is deployed and publicly accessible first.`
  );
  process.exit(1);
}
