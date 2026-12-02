import { mkdir, readdir, writeFile } from "node:fs/promises";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
if (!/^\/[a-zA-Z0-9_-]+$/.test(base)) {
  throw new Error("Build and generate redirects with the same GitHub Pages base path.");
}

const out = new URL("../out/", import.meta.url);
const sections = new Set(["about","credits","dictionary","kana","learn","mock","placement","practice","progress","resources","roadmap","settings"]);
const entries = await readdir(out, { withFileTypes: true, recursive: true });
const routes = entries.flatMap(entry => {
  if (!entry.isFile() || entry.name !== "index.html") return [];
  const route = entry.parentPath.slice(out.pathname.replace(/\/$/, "").length).replace(/^\//, "");
  return route === "" || sections.has(route.split("/")[0]) ? [route] : [];
});

for (const route of routes) {
  const folder = new URL(`manabi/${route ? route + "/" : ""}`, out);
  await mkdir(folder, { recursive: true });
  const target = `${base}/${route ? route + "/" : ""}`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${target}"><link rel="canonical" href="${target}"><title>Manabi</title><script>location.replace(${JSON.stringify(target)} + location.search + location.hash)</script></head><body><p><a href="${target}">Continue to Manabi</a></p></body></html>\n`;
  await writeFile(new URL("index.html", folder), html);
}

const previousScope = `${base}/manabi/`;
const retire = `self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil((async () => {
  const scope = ${JSON.stringify(previousScope.slice(0, -1))};
  const keys = await caches.keys();
  await Promise.all(keys.filter(key => key.startsWith("manabi-") && key.endsWith("-" + scope)).map(key => caches.delete(key)));
  await self.registration.unregister();
})()));
`;
await writeFile(new URL("manabi/sw.js", out), retire);
console.log(`Prepared ${routes.length} redirects for earlier Manabi links.`);
