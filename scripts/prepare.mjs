import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { levels, base, origin } from "../lib/paths.ts";
import { lessonGroups, modes, sections } from "../lib/catalog.ts";
const root=new URL("../",import.meta.url);
const publicFile=(file)=>new URL("public/"+file,root);
await mkdir(publicFile("data/"),{recursive:true});
await Promise.all([
  ...levels.map(level=>copyFile(new URL(`content/${level}/pack.json`,root),publicFile(`data/${level}.json`))),
  copyFile(new URL("content/strokes.json",root),publicFile("data/strokes.json")),
]);
const url=(page)=>new URL(base+page,origin).href;
const routes=[
  "/",...sections.map(section=>`/${section}/`),...modes.map(mode=>`/practice/${mode}/`),
  ...levels.flatMap(level=>[`/learn/${level}/`,`/mock/${level}/`,...lessonGroups[level].flatMap(unit=>unit.lessons.map(([slug])=>`/learn/${level}/${slug}/`))]),
];
await writeFile(publicFile("manifest.webmanifest"),JSON.stringify({
  id:base+"/",name:"Manabi · Learn Japanese",short_name:"Manabi",start_url:base+"/",scope:base+"/",
  description:"Learn Japanese in English and Hinglish.",display:"standalone",background_color:"#f7f8f4",theme_color:"#24553e",lang:"en",
  icons:[{src:base+"/images/icon-192.png",sizes:"192x192",type:"image/png",purpose:"any"},{src:base+"/images/icon-512.png",sizes:"512x512",type:"image/png",purpose:"any"}],
},null,2)+"\n");
await writeFile(publicFile("robots.txt"),`User-agent: *\nAllow: /\nSitemap: ${url("/sitemap.xml")}\n`);
await writeFile(publicFile("sitemap.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(page=>`  <url><loc>${url(page)}</loc></url>`).join("\n")}\n</urlset>\n`);
