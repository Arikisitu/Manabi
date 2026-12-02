import { mkdir, readFile, writeFile } from "node:fs/promises";
import { unzipSync, strFromU8 } from "fflate";
import { toRomaji } from "wanakana";

const cache = new URL("../.cache/",import.meta.url);
const content = new URL("../content/",import.meta.url);
const releases = {
  openjlpt: process.env.OPENJLPT_REVISION || "0d1d3410bec90bd4098a7c72de820543cb4f707c",
  kanjivg: "20260714",
};
const open = `https://raw.githubusercontent.com/evanclan/OpenJLPT/${releases.openjlpt}/data/json`;
const levels = ["n5","n4","n3","n2","n1"];
const defaultUpdate = process.argv.includes("--refresh");
const bool = arg=>process.argv.includes(arg);
const reading = value=>value.normalize("NFC");
const key = (word,kana)=>word+"\t"+kana;
const b = (en,hinglish)=>({en,hinglish});
const file = (name,dir=content)=>new URL(name,dir);

await mkdir(cache,{recursive:true});

async function get(name,url) {
  const target = file(name,cache);
  if(!defaultUpdate) {
    try { return await readFile(target); } catch(error) { if(error.code!=="ENOENT") throw error; }
  }
  const response = await fetch(url,{signal:AbortSignal.timeout(60000)});
  if(!response.ok) throw new Error(`Dataset request failed (${response.status}): ${url}`);
  const data = Buffer.from(await response.arrayBuffer());
  await writeFile(target,data);
  return data;
}

const rows = async name=>(await readFile(file(name),"utf8")).trim().split(/\r?\n/u).map(line=>line.split("\t"));
const grammar = (await rows("grammar.tsv")).map(row=>{
  const [level,id,pattern,formation,en,hi,errEn,errHi,compareEn,compareHi,...tail]=row;
  if(row.length!==17) throw new Error(`Grammar ${id} has ${row.length} columns`);
  return {level,id,pattern,formation,meaning:b(en,hi),mistake:b(errEn,errHi),compare:b(compareEn,compareHi),examples:tail.slice(0,3).map(value=>{
    const parts=value.match(/^(.*)\|([^|]*)\|([^|]*)$/u);
    if(!parts) throw new Error(`Missing bilingual example in ${id}`);
    return {ja:parts[1],translation:b(parts[2],parts[3])};
  }),check:{prompt:tail[3],options:tail.slice(4,7),answer:tail[4]},reviewed:false};
});
const custom = (await rows("lexicon.tsv")).map(([level,ja,kana,en,hi,example,eEn,eHi])=>({
  level,ja,kana,romaji:toRomaji(kana),meaning:b(en,hi),example:example?{ja:example,translation:b(eEn,eHi)}:undefined,reviewed:false,source:"manabi",tags:[],
}));
const kanjiNotes = Object.fromEntries((await rows("kanji-notes.tsv")).map(([glyph,hi,enNote,hiNote])=>[glyph,{hi,notes:b(enNote,hiNote)}]));
const localGlosses = Object.fromEntries(await rows("dictionary-hinglish.tsv"));
const approvedExamples = Object.fromEntries(await rows("example-translations.tsv"));
const corrections = { "厚い":"thick", "せっけん":"soap", "一日":"one day; throughout the day", "細い":"thin; narrow", "角":"corner", "晩":"evening" };
const [vocabN5,kanjiN5,kanjiN4,strokeZip] = await Promise.all([
  get("n5.json",`${open}/vocab/n5.json`),
  get("kanji-n5.json",`${open}/kanji/n5.json`),
  get("kanji-n4.json",`${open}/kanji/n4.json`),
  get("kanjivg.zip",`https://github.com/KanjiVG/kanjivg/releases/download/r${releases.kanjivg}/kanjivg-${releases.kanjivg}-main.zip`),
]);
const kanjiAdvanced = await Promise.all(levels.slice(2).map(level=>get(`kanji-${level}.json`,`${open}/kanji/${level}.json`).then(JSON.parse)));
const archives = unzipSync(strokeZip,{filter:({name})=>name.endsWith(".svg")});
const strokes = {};
const glyphs = new Set("あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽゃゅょっアイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポャュョッー");
const n5Letters = [...JSON.parse(kanjiN5),...JSON.parse(kanjiN4).filter(item=>Object.hasOwn(kanjiNotes,item.character)).slice(0,16)];
const kanjiSets = { n5:n5Letters, n4:JSON.parse(kanjiN4).filter(item=>Object.hasOwn(kanjiNotes,item.character) && !n5Letters.some(k=>k.character===item.character)).slice(0,9) };
for(const [i,level] of levels.slice(2).entries()) kanjiSets[level]=kanjiAdvanced[i].filter(item=>Object.hasOwn(kanjiNotes,item.character)).slice(0,9);
for (const entry of Object.values(kanjiSets).flat()) glyphs.add(entry.character);
for (const glyph of glyphs) {
  const name=`kanji/${glyph.codePointAt(0).toString(16).padStart(5,"0")}.svg`;
  const svg = archives[name];
  if(!svg) continue;
  const paths = [...strFromU8(svg).matchAll(/<path\b[^>]*\sd="([MLQCZmlqczHVSTA0-9.,\s-]+)"/gu)].map(match=>match[1]);
  if(paths.length) strokes[glyph]=paths;
}
await writeFile(file("strokes.json"),JSON.stringify(strokes)+"\n");

const sourceVocabulary = JSON.parse(vocabN5);
const seeds = new Map(custom.filter(word=>word.level==="n5").map(word=>[key(word.ja,word.kana),word]));
const vocab = [];
for(const row of sourceVocabulary) {
  const kana = reading(row.reading);
  const id = key(row.word,kana);
  const override = seeds.get(id);
  const gloss = localGlosses[row.id];
  const sourceExample = row.examples?.find(item=>item.en&&approvedExamples[item.tatoeba_id]);
  const example = override?.example ?? (sourceExample ? {ja:sourceExample.furigana || sourceExample.ja,translation:b(sourceExample.en,approvedExamples[sourceExample.tatoeba_id]),tatoeba:sourceExample.tatoeba_id} : undefined);
  if(!override && !gloss && !bool("--allow-incomplete")) throw new Error(`Hinglish gloss missing for ${row.word}, ${row.id}`);
  vocab.push({
    id:`n5-w-${row.id}`,level:"n5",ja:row.word,kana,romaji:toRomaji(kana),meaning:b(override?.meaning.en||corrections[row.word]||row.meanings.join("; "),override?.meaning.hinglish||gloss||""),example,tags:row.pos??[],source:"openjlpt",reviewed:false,
  });
  seeds.delete(id);
}
const idFor = (word)=>`${word.level}-w-${[...word.ja+"-"+word.kana].map(c=>c.codePointAt(0).toString(16)).join("-")}`;
vocab.push(...[...seeds.values(),...custom.filter(word=>word.level!=="n5")].map(word=>({...word,id:idFor(word)})));

for(const level of levels) {
  const levelVocabulary = vocab.filter(word=>word.level===level);
  const kanji = kanjiSets[level].map(item=>{
    const note = kanjiNotes[item.character];
    if(!note) throw new Error(`Missing kanji note: ${item.character}`);
    const related = [...new Set([...item.words.filter(word=>vocab.some(v=>v.ja===word)),...vocab.filter(word=>word.ja.includes(item.character)&&word.ja!==item.character).map(word=>word.ja),...item.words])];
    return {id:`${level}-k-${item.character.codePointAt(0).toString(16)}`,level,ja:item.character,meaning:b(item.meanings.slice(0,3).join("; "),note.hi),onyomi:item.onyomi,kunyomi:item.kunyomi,radical:item.radical||item.character,strokes:item.strokes,words:related.slice(0,3),mnemonic:note.notes,source:"openjlpt",reviewed:false};
  });
  const folder = new URL(`${level}/`,content);
  await mkdir(folder,{recursive:true});
  await writeFile(file("pack.json",folder),JSON.stringify({version:1,level,vocab:levelVocabulary,kanji,grammar:grammar.filter(entry=>entry.level===level)})+"\n");
  console.log(`${level}: ${levelVocabulary.length} words, ${kanji.length} kanji, ${grammar.filter(entry=>entry.level===level).length} grammar patterns`);
}
const upstream = await get("upstream-meta.json",`${open}/meta.json`).then(JSON.parse);
await writeFile(file("source-versions.json"),JSON.stringify({...releases,generatedFrom:upstream},null,2)+"\n");
