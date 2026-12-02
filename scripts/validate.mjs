import { readFile } from "node:fs/promises";
import { packSchema } from "../lib/content-schema.mjs";
import { lessonGroups } from "../lib/catalog.ts";
import { units } from "../content/units.ts";

const load = name=>readFile(new URL(`../content/${name}`,import.meta.url),"utf8").then(JSON.parse);
const seen = new Set();
const strokes = await load("strokes.json");
for(const [level,groups] of Object.entries(lessonGroups)) {
  const pack=packSchema.parse(await load(`${level}/pack.json`));
  if(pack.level!==level) throw new Error(`Wrong level in ${level}`);
  for(const item of [...pack.vocab,...pack.kanji,...pack.grammar]) {
    if(item.level!==level || seen.has(`${level}/${item.id}`)) throw new Error(`Duplicate or misplaced content ID ${item.id}`);
    seen.add(`${level}/${item.id}`);
  }
  const unused = new Set(pack.grammar.map(entry=>entry.id));
  for(const group of groups) {
    const curriculum=units[group.id];
    if(!curriculum) throw new Error(`Missing unit content for ${group.id}`);
    for (const [, , , tags] of group.lessons) {
      for(const tag of tags.split(",").filter(Boolean)) {
        if(!unused.delete(tag)) throw new Error(`Unknown or duplicate grammar target ${tag}`);
      }
    }
  }
  if(unused.size) throw new Error(`Unused grammar in ${level}: ${[...unused].join(", ")}`);
  for(const entry of pack.kanji) if(!strokes[entry.ja]?.length) throw new Error(`Missing KanjiVG strokes for ${entry.ja}`);
  console.log(`${level.toUpperCase()}: ${pack.vocab.length} bilingual words, ${pack.kanji.length} kanji, ${pack.grammar.length} grammar points`);
}
