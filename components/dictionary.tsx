"use client";

import Link from "next/link";
import { BookOpenText, Search } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import Fuse from "fuse.js";
import { toHiragana } from "wanakana";
import type { Kanji, Word } from "@/lib/data";
import type { Level } from "@/lib/paths";
import { LevelPicker } from "./practice";
import { Copy } from "./state";
import { PackGate, PageHead, StrokePad, WordEntry } from "./study-ui";
import { Button } from "./ui/button";

type Entry = Word | Kanji;
const isWord = (entry:Entry):entry is Word=>"kana" in entry;

export function Dictionary({initial="",startLevel="n5"}:{initial?:string;startLevel?:Level}) {
  const [query,setQuery]=useState(initial);
  const deferred=useDeferredValue(query);
  const [level,setLevel]=useState<Level>(startLevel);
  const [kind,setKind]=useState<"Words"|"Kanji">("Words");
  return <>
    <PageHead eyebrow="Reference" title="Dictionary" description="Look up words and kanji using Japanese, romaji, English, or Hinglish."/>
    <section className="panel dictionary-controls stack">
      <label className="field"><span>Search the selected level</span><span className="dictionary-field"><Search size={20}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Try 食べる, taberu, water, or paani" autoComplete="off"/></span></label>
      <div className="flex-row spread"><LevelPicker level={level} onChange={setLevel}/><div className="tabs" role="group" aria-label="Dictionary category">{(["Words","Kanji"] as const).map(value=><Button key={value} aria-pressed={kind===value} className={kind===value?"selected":""} onClick={()=>setKind(value)}>{value}</Button>)}</div></div>
    </section>
    <PackGate level={level}>{pack=><DictionaryList key={`${level}-${kind}-${deferred}`} entries={kind==="Words"?pack.vocab:pack.kanji} query={deferred} limit={18}/>}</PackGate>
    <p className="subtle dictionary-credit">Dictionary data from JMdict and KANJIDIC2 (EDRDG), via OpenJLPT. <Link className="link-text" href="/credits">Credits and licenses</Link></p>
  </>;
}

function DictionaryList({entries,query,limit}:{entries:Entry[];query:string;limit:number}) {
  const search=useMemo(()=>new Fuse(entries,{keys:["ja","kana","romaji","meaning.en","meaning.hinglish","onyomi","kunyomi"],includeScore:true,threshold:.29,ignoreLocation:true}),[entries]);
  const value=query.trim();
  const matches=useMemo(()=>{
    if(!value)return entries;
    const actual=value.normalize("NFKC").toLowerCase();
    const kana=toHiragana(actual);
    const exact=entries.filter(entry=>entry.ja===actual||(isWord(entry)?entry.kana===actual||entry.kana===kana||entry.romaji===actual:entry.onyomi.includes(actual)||entry.kunyomi.includes(actual)));
    const direct=search.search(actual).map(result=>result.item);
    const combined=[...exact,...direct,...(kana!==actual&&/[ぁ-ん]/u.test(kana)?search.search(kana).map(result=>result.item):[])];
    return [...new Map(combined.map(entry=>[entry.id,entry])).values()];
  },[value,entries,search]);
  const [count,setCount]=useState(limit);
  if(!matches.length)return <section className="panel empty"><BookOpenText size={35} className="empty-icon"/><h2>No matches</h2><p>Try another spelling, level, or the other dictionary category.</p></section>;
  return <section className="panel stack dictionary-results">
    <p className="subtle" role="status">{matches.length} {matches.length===1?"result":"results"}</p>
    <div>{matches.slice(0,count).map(entry=>isWord(entry)?<WordEntry word={entry} key={entry.id}/>:<details className="entry" key={entry.id}><summary><strong lang="ja" className="dictionary-kanji">{entry.ja}</strong> <Copy value={entry.meaning}/></summary><p className="subtle"><span lang="ja">{entry.onyomi.join("・")} / {entry.kunyomi.join("・")}</span> · {entry.strokes} strokes · radical <span lang="ja">{entry.radical}</span></p><StrokePad glyph={entry.ja}/><p><Copy value={entry.mnemonic}/></p></details>)}</div>
    {matches.length>count&&<div><Button onClick={()=>setCount(n=>n+limit)}>Show more results</Button></div>}
  </section>;
}
