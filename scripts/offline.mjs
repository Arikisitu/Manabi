import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
const base=process.env.NEXT_PUBLIC_BASE_PATH||"";
const out=new URL("../out/",import.meta.url);
const files=(await readdir(out,{recursive:true,withFileTypes:true})).filter(entry=>entry.isFile()).map(entry=>entry.parentPath.slice(out.pathname.length)+"/"+entry.name).map(path=>path.replace(/^\//,""));
const assets=files.filter(path=>path.startsWith("_next/static/")&&/\.(js|css|woff2)$/u.test(path) && !/\.woff2$/u.test(path));
const entries=files.filter(path=>/^(learn\/n[1-5]\/|kana\/|practice\/|mock\/).*(index\.html|\.txt)$/u.test(path));
const home = await readFile(new URL("index.html",out),"utf8");
const homeAssets = [...new Set([...home.matchAll(/(?:href|src)="([^"]+)"/gu)].map(match=>match[1]).filter(url=>url.startsWith(base+"/_next/static/")).map(url=>url.slice(base.length+1)))];
const version=createHash("sha256").update(JSON.stringify(assets)).update(await readFile(new URL("data/n5.json",out))).digest("hex").slice(0,12);
const code=`
const prefix = ${JSON.stringify(base)};
const cacheName = "manabi-${version}-" + prefix;
const assets = ${JSON.stringify(assets)};
const homeAssets = ${JSON.stringify(homeAssets)};
const pages = ${JSON.stringify(entries)};
const paths = items => items.map(path => prefix + "/" + path);
const cleanPages = files => files.flatMap(file => file.endsWith("index.html") ? [file.replace(/index\\.html$/, "")] : [file]);
self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(paths(["","images/mark.svg","images/kyoto.webp","images/kyoto-small.webp","manifest.webmanifest",...homeAssets]))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key=>key.startsWith("manabi-")&&key.endsWith("-"+prefix)&&key!==cacheName).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin || !url.pathname.startsWith(prefix + "/")) return;
  const isNavigation = request.mode === "navigate";
  const stateful = !isNavigation && request.headers.get("RSC") === "1";
  if (stateful && !url.pathname.endsWith(".txt")) return;
  event.respondWith(caches.open(cacheName).then(async cache => {
    if (!isNavigation) {
      const stored = await cache.match(request);
      if (stored) return stored;
    }
    try {
      const response = await fetch(request);
      if (response.ok && response.type !== "opaque" && response.status !== 206) {
        const copy = response.clone();
        await cache.put(request,copy).catch(()=>{});
      }
      return response;
    } catch (error) {
      return await cache.match(request,{ignoreSearch:true,ignoreVary:true}) || (isNavigation ? await cache.match(prefix + "/") : undefined) || Response.error();
    }
  }));
});
self.addEventListener("message", event => {
  const level = event.data?.level;
  if (event.data?.type !== "DOWNLOAD_LEVEL" || !/^n[1-5]$/.test(level)) return;
  const group = pages.filter(file=>file.startsWith("learn/"+level+"/")||file.startsWith("mock/"+level+"/")||file.startsWith("kana/")||file.startsWith("practice/"));
  const files = paths([...new Set(["data/"+level+".json","data/strokes.json","learn/","settings/","progress/","dictionary/",...assets,...cleanPages(group)])]);
  event.waitUntil(caches.open(cacheName).then(async cache=>{
    for(let i=0;i<files.length;i+=18) await cache.addAll(files.slice(i,i+18));
  }).then(()=>event.ports[0]?.postMessage({ok:true}),()=>event.ports[0]?.postMessage({ok:false})));
});
`;
await writeFile(new URL("sw.js",out),code);
await writeFile(new URL(".nojekyll",out),"");
console.log(`Offline worker prepared with ${assets.length} core scripts/styles and ${entries.length} study files`);
