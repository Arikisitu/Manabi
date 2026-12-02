"use client";

import Link from "next/link";
import { BookOpen, Check, ChevronRight, Circle, Headphones, Languages, PartyPopper, PenTool, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { type LevelPack, type Grammar, type Kanji } from "@/lib/data";
import { lessonGroups, counts } from "@/lib/catalog";
import { type Passage, units } from "@/content/units";
import { levelDetails, type Level } from "@/lib/paths";
import { addAttempt, completeLesson } from "@/lib/progress";
import { LevelCards } from "./home";
import { Copy, useProgress } from "./state";
import { Japanese, PackGate, PageHead, StrokePad, VoiceButton, WordEntry } from "./study-ui";
import { Button } from "./ui/button";

export function Curriculum() {
  return <><PageHead eyebrow="Study" title="Learning path" description="Choose a level and work through its units in order. Your place is saved on this device."/><LevelCards/></>;
}

export function LevelPage({level}:{level:Level}) {
  const {progress}=useProgress();
  const detail=levelDetails[level];
  const done=Object.keys(progress.completed).filter(id=>id.startsWith(level+"-")).length;
  return <>
    <Link className="link-text" href="/learn">All levels</Link>
    <PageHead eyebrow={`JLPT ${level.toUpperCase()} · ${detail.milestone}`} title={detail.name} description={detail.subtitle}>
      <div className="flex-row"><span className="row-tag"><Check size={15}/> {done} / {counts[level]} lessons</span>{level!=="n5"&&<span className="row-tag">Starter curriculum</span>}<Link href={`/mock/${level}`} className="btn secondary"><PenTool size={16}/> Try a mock test</Link></div>
    </PageHead>
    <PackGate level={level}>{pack=><div className="layout-two">
      <div className="stack">
        {lessonGroups[level].map(unit=><section key={unit.id} className="panel">
          <h2>{unit.title}</h2><p className="subtle"><Copy value={{en:"Study the lessons in order, then try the unit practice.",hinglish:unit.hi+" — pehle lessons karo, phir unit ki practice."}}/></p>
          {unit.lessons.map(([slug,title,hi,patterns])=>{
            const complete=!!progress.completed[`${level}-${slug}`];
            return <Link key={slug} className="list-row" href={`/learn/${level}/${slug}`}>
              <span className="tool-icon">{complete?<Check size={19}/>:patterns?<BookOpen size={19}/>:<Headphones size={19}/>}</span>
              <div><h3>{title}</h3><small>{progress.settings.language==="en"?(patterns?"Lesson":"Reading and listening"):hi}</small></div><ChevronRight size={18}/>
            </Link>;
          })}
        </section>)}
      </div><section className="panel stack">
        <h2>Course content</h2>
        <p><strong>{pack.vocab.length}</strong> vocabulary entries · <strong>{pack.kanji.length}</strong> kanji · <strong>{pack.grammar.length}</strong> grammar patterns</p>
        {level==="n5"?<p className="subtle">Start with the core words in each lesson. The extra vocabulary lists and dictionary help you review the rest.</p>:<p className="subtle">This starter unit covers a sample of {level.toUpperCase()} material. See the roadmap for curriculum status.</p>}
        <Link className="btn secondary" href={`/dictionary/?level=${level}`}><Languages size={16}/>Browse this level’s words</Link>
        <Link className="btn secondary" href={`/practice/flashcards/?level=${level}`}><Sparkles size={16}/>Review flashcards</Link>
      </section>
    </div>}</PackGate>
  </>;
}

function GrammarBlock({grammar,index}:{grammar:Grammar;index:number}) {
  const {setProgress}=useProgress();
  const [selected,setSelected]=useState<string>();
  const options=[...grammar.check.options.slice(index%3),...grammar.check.options.slice(0,index%3)];
  return <article className="entry stack">
    <div><h2 lang="ja">{grammar.pattern}</h2><p className="subtle">{grammar.formation}</p></div>
    <p><Copy value={grammar.meaning}/></p>
    {grammar.examples.map(example=><div className="entry-example" key={example.ja}><Japanese text={example.ja}/><p><Copy value={example.translation}/></p></div>)}
    <div className="grammar-extra"><div><strong>Common mistake</strong><p><Copy value={grammar.mistake}/></p></div><div><strong>Compare</strong><p><Copy value={grammar.compare}/></p></div></div>
    <div><h3>Try it</h3><Japanese text={grammar.check.prompt}/><div className="flex-row">
      {options.map(option=><Button key={option} className={selected===option?"selected":""} disabled={!!selected} onClick={()=>{setSelected(option);setProgress(p=>addAttempt(p,`grammar-${grammar.level}-${grammar.id}`,"Grammar",grammar.pattern,option===grammar.check.answer));}}><span lang="ja">{option}</span></Button>)}
    </div>{selected&&<p className={`notice ${selected===grammar.check.answer?"success":"error"}`} role="status">{selected===grammar.check.answer?"Correct!":<>Answer <strong lang="ja">{grammar.check.answer}</strong></>}</p>}</div>
  </article>;
}
function KanjiBlock({entry}:{entry:Kanji}) {
  return <article className="entry stack">
    <div className="flex-row"><span className="jp-big" lang="ja">{entry.ja}</span><div><h3><Copy value={entry.meaning}/></h3><span className="row-tag">Radical <span lang="ja">{entry.radical}</span> · {entry.strokes} strokes</span></div></div>
    <div className="two-grid"><p>On reading <span lang="ja">{entry.onyomi.join("・")||"—"}</span></p><p>Kun reading <span lang="ja">{entry.kunyomi.join("・")||"—"}</span></p></div>
    <StrokePad glyph={entry.ja} key={entry.ja}/>
    <p><strong>Memory cue</strong> <Copy value={entry.mnemonic}/></p>
    {!!entry.words.length&&<p>{entry.words.map(word=><Link href={`/dictionary/?q=${encodeURIComponent(word)}`} className="link-text kanji-word" lang="ja" key={word}>{word}</Link>)}</p>}
  </article>;
}

function PassageBlock({passage,pack,id,listening=false}:{passage:Passage;pack:LevelPack;id:string;listening?:boolean}) {
  const {setProgress}=useProgress();
  const [show,setShow]=useState(!listening);
  const [translate,setTranslate]=useState(false);
  const [choice,setChoice]=useState<number>();
  return <article className="stack">
    <div className="flex-row spread"><h2>{listening?"Listen and understand":"Read and understand"}</h2>{listening&&<VoiceButton text={passage.text} label="Play Japanese dialogue" onUnavailable={()=>setShow(true)}/>}</div>
    {listening&&<div><Button aria-pressed={show} onClick={()=>setShow(!show)}>{show?"Hide transcript":"Show transcript"}</Button></div>}
    {show&&<div className="entry-example passage"><Japanese text={passage.text} lookup={pack.vocab} reveal/></div>}
    <div><Button variant="quiet" aria-pressed={translate} onClick={()=>setTranslate(!translate)}>{translate?"Hide translation":"Show translation"}</Button>
    {translate&&<p className="notice"><Copy value={passage.translation}/></p>}</div>
    <strong><Copy value={passage.question}/></strong>
    <div className="quiz-options">{passage.options.map((option,index)=><button key={option.en} type="button" className={`option ${choice!==undefined&&index===passage.answer?"right":choice===index?"wrong":""}`} disabled={choice!==undefined} onClick={()=>{setChoice(index);setProgress(p=>addAttempt(p,id,listening?"Listening":"Reading",passage.question.en,index===passage.answer));}}><Copy value={option}/></button>)}</div>
    {choice!==undefined&&<p className={`notice ${choice===passage.answer?"success":"error"}`} role="status">{choice===passage.answer?"Correct!":"The expected answer is highlighted."}</p>}
  </article>;
}

const celebrationColors=["#63956b","#e9a887","#b9895e","#9278aa","#739f9b","#d9af55"];

function Confetti() {
  return <span className="confetti" aria-hidden="true">
    {celebrationColors.map((color,index)=><motion.i key={color} style={{background:color}} initial={{opacity:1,x:0,y:0,rotate:0}} animate={{opacity:[1,1,0],x:(index-2.5)*20,y:[0,-(25+(index%3)*12),12],rotate:(index-2.5)*115}} transition={{duration:.7+index*.035,ease:"easeOut"}}/>)}
  </span>;
}

const tabs=["Grammar","Vocabulary","Kanji","Reading","Listening"] as const;

export function Lesson({level,slug}:{level:Level;slug:string}) {
  const group=lessonGroups[level].find(unit=>unit.lessons.some(lesson=>lesson[0]===slug))!;
  const definition=group.lessons.find(lesson=>lesson[0]===slug)!;
  const all=lessonGroups[level].flatMap(unit=>[...unit.lessons]);
  const index=all.findIndex(lesson=>lesson[0]===slug);
  const inGroup=group.lessons.findIndex(lesson=>lesson[0]===slug);
  const content=units[group.id];
  const id=`${level}-${slug}`;
  const path=`/learn/${level}/${slug}`;
  const {progress,setProgress,ready}=useProgress();
  const [tab,setTab]=useState<typeof tabs[number]>(definition[3]?"Grammar":"Reading");
  const [celebrate,setCelebrate]=useState(false);
  const reduced=useReducedMotion();
  const done=!!progress.completed[id];
  useEffect(()=>{if(ready)setProgress(p=>p.lastLesson===path?p:{...p,lastLesson:path});},[path,ready,setProgress]);

  return <>
    <div className="flex-row"><Link className="link-text" href={`/learn/${level}`}>{level.toUpperCase()} learning path</Link><ChevronRight size={15}/><span className="subtle">{group.title}</span></div>
    <PageHead eyebrow={`Lesson ${index+1} of ${all.length}`} title={progress.settings.language==="hinglish"?definition[2]:definition[1]} description={progress.settings.language==="both"?definition[2]:undefined}/>
    <PackGate level={level}>{pack=>{
      const grammar=definition[3].split(",").map(tag=>pack.grammar.find(item=>item.id===tag)).filter((item):item is Grammar=>!!item);
      const perLesson=Math.ceil(pack.kanji.length/all.length);
      const chosen=pack.kanji.slice(index*perLesson,index*perLesson+perLesson);
      const kanji=chosen.length?chosen:pack.kanji.slice((index%3)*2,(index%3)*2+2);
      const focus=content.words.slice(inGroup*3,inGroup*3+3).map(term=>pack.vocab.find(item=>item.ja===term&&(term!=="私"||item.kana==="わたし"))).filter(item=>item!==undefined);
      const sliceSize=Math.ceil(pack.vocab.length/all.length);
      const extra=pack.vocab.slice(index*sliceSize,(index+1)*sliceSize).filter(entry=>!focus.some(word=>word.id===entry.id));
      return <div className="layout-two">
        <section className="panel stack">
          <div className="tabs" role="group" aria-label="Lesson activities">{tabs.filter(name=>name!=="Grammar"||grammar.length).map(name=><Button key={name} aria-pressed={tab===name} className={tab===name?"selected":""} onClick={()=>setTab(name)}>{name}</Button>)}</div>
          {tab==="Grammar"&&grammar.map((item,i)=><GrammarBlock key={item.id} grammar={item} index={index+i}/>)}
          {tab==="Vocabulary"&&<section><h2>Vocabulary</h2>{focus.map(word=><WordEntry key={word.id} word={word}/>)}{extra.length>0&&<details className="more-words"><summary>Study {extra.length} more words</summary>{extra.map(word=><WordEntry key={word.id} word={word}/>)}</details>}</section>}
          {tab==="Kanji"&&<div>{kanji.length?kanji.map(entry=><KanjiBlock key={entry.id} entry={entry}/>):<p>Kanji for this starter unit will be added as the course expands.</p>}</div>}
          {tab==="Reading"&&<PassageBlock passage={content.reading} pack={pack} id={`reading-${group.id}`}/>}
          {tab==="Listening"&&<PassageBlock passage={content.listening} pack={pack} id={`listening-${group.id}`} listening/>}
          {celebrate&&<motion.p className="congrats flex-row" role="status" initial={reduced?false:{scale:.96,opacity:0}} animate={{scale:1,opacity:1}}><PartyPopper size={19}/> Lesson complete. You earned 25 XP!{!reduced&&<Confetti/>}</motion.p>}
          <div className="flex-row">
            <Button variant={done?"secondary":"primary"} disabled={done} onClick={()=>{setProgress(p=>completeLesson(p,id,path));setCelebrate(true);}}><Check size={17}/>{done?"Lesson completed":"Mark lesson complete"}</Button>
            {done&&all[index+1]&&<Link className="btn primary" href={`/learn/${level}/${all[index+1][0]}`}>Next lesson</Link>}
          </div>
        </section>
        <aside className="panel lesson-menu"><h3>{group.title}</h3>{group.lessons.map(([code,title])=><Link className={`list-row ${code===slug?"active":""}`} aria-current={code===slug?"page":undefined} key={code} href={`/learn/${level}/${code}`}>{progress.completed[`${level}-${code}`]?<Check size={15}/>:<Circle size={14}/>} {title}</Link>)}</aside>
      </div>;
    }}</PackGate>
  </>;
}
