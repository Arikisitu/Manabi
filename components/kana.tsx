"use client";

import { useEffect, useState } from "react";
import { Clock3, Keyboard, Link2, RotateCcw } from "lucide-react";
import { basics, kanaAnswers, kanaClues, kanaGroups, kanaReading, script, type KanaSet } from "@/lib/kana";
import { addAttempt, matchesAnswer } from "@/lib/progress";
import { Copy, useProgress } from "./state";
import { PageHead, StrokePad, VoiceButton } from "./study-ui";
import { Button } from "./ui/button";

const shuffle = <T,>(values:readonly T[])=>values.map(value=>({value,n:Math.random()})).sort((a,b)=>a.n-b.n).map(entry=>entry.value);
const drills = ["Chart","Typing","Speed quiz","Matching"] as const;
type Drill = typeof drills[number];

function KanaMnemonics({id}:{id:string}) {
  if(id==="antenna")return <svg viewBox="0 0 110 70" aria-hidden="true"><path d="M53 60V29m-13 31h26M51 29l9-12m-4 17 15-6m-27-3 3-12" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" fill="none"/><circle cx="53" cy="28" r="5" fill="#b87158"/><path d="M74 15q8 8 6 17m3-23q12 13 10 26" stroke="#b87158" strokeWidth="2.5" fill="none" strokeLinecap="round"/></svg>;
  if(id==="people")return <svg viewBox="0 0 110 70" aria-hidden="true"><circle cx="42" cy="23" r="9" fill="#b87158"/><circle cx="68" cy="23" r="9" fill="#659372"/><path d="M29 58q0-19 13-19t13 19m0 0q0-19 13-19t13 19" stroke="currentColor" strokeWidth="3.5" fill="none"/></svg>;
  if(id==="umbrella")return <svg viewBox="0 0 110 70" aria-hidden="true"><path d="M25 42q2-22 30-22t30 22H25Zm30 0v14q0 7 8 7" stroke="currentColor" strokeWidth="3" fill="none"/><path d="M55 5q-9 10 0 11 9-1 0-11Z" fill="#679c95"/></svg>;
  if(id==="path")return <svg viewBox="0 0 110 70" aria-hidden="true"><path d="M27 17q31 2 36 13T49 45q-7 10 27 12" stroke="currentColor" strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="6 8"/><circle cx="81" cy="57" r="6" fill="#b87158"/></svg>;
  return <svg viewBox="0 0 110 70" aria-hidden="true"><ellipse cx="54" cy="35" rx="38" ry="15" transform="rotate(-25 54 35)" stroke="currentColor" strokeWidth="2.5" fill="none"/><circle cx="54" cy="35" r="10" fill="#b87158"/><circle cx="83" cy="20" r="5" fill="currentColor"/></svg>;
}

function KanaQuiz({source,katakana,speed}:{source:string[];katakana:boolean;speed:boolean}) {
  const {setProgress}=useProgress();
  const [queue,setQueue]=useState<string[]>([]);
  const [index,setIndex]=useState(0);
  const [score,setScore]=useState(0);
  const [input,setInput]=useState("");
  const [result,setResult]=useState<boolean>();
  const [end,setEnd]=useState<number>();
  const [now,setNow]=useState(0);
  useEffect(()=>{if(!end)return;const tick=setInterval(()=>setNow(Date.now()),200);return()=>clearInterval(tick);},[end]);
  const seconds=end?Math.max(0,Math.ceil((end-now)/1000)):0;
  const finished=queue.length>0&&(index>=queue.length||(speed&&seconds<=0));
  const char=queue[index];
  const options=char?[...new Set([char,...source.filter(item=>kanaReading(item)!==kanaReading(char)).slice(index%5,index%5+3)])].sort((a,b)=>((a.charCodeAt(0)+index*19)%11)-((b.charCodeAt(0)+index*19)%11)):[];
  const start=()=>{const time=Date.now();setQueue(shuffle(source).slice(0,10));setIndex(0);setScore(0);setInput("");setResult(undefined);setNow(time);setEnd(speed?time+45000:undefined);};
  function check(value:string) {
    if(result!==undefined||finished||!char)return;
    const correct=matchesAnswer(value,kanaAnswers(char),false);
    setResult(correct);if(correct)setScore(n=>n+1);
    setProgress(p=>addAttempt(p,`kana-${katakana?"k":"h"}-${char}`,"Kana",script(char,katakana),correct));
  }
  return <section className="panel narrow stack">
    {!queue.length?<><h2>{speed?"45-second kana sprint":"Type the reading"}</h2><p>Read up to 10 kana and answer in romaji.</p><div><Button variant="primary" onClick={start}>{speed?<Clock3 size={18}/>:<Keyboard size={18}/>} Start drill</Button></div></>:finished?<><h2>{speed&&seconds===0?"Time’s up":"Drill complete"}</h2><div className="result-score">{score} / {queue.length}</div><div><Button variant="primary" onClick={start}><RotateCcw size={16}/> Try again</Button></div></>:<>
      <div className="flex-row spread"><span className="subtle">Item {index+1} of {queue.length}</span>{speed&&<strong>{seconds}s remaining</strong>}</div>
      <span className="jp-big" lang="ja">{script(char,katakana)}</span>
      {speed?<div className="flex-row">{options.map(option=><Button key={option} disabled={result!==undefined} onClick={()=>check(kanaReading(option))}>{kanaReading(option)}</Button>)}</div>:<form className="flex-row" onSubmit={event=>{event.preventDefault();check(input);}}><label className="field"><span>Romaji reading</span><input autoComplete="off" autoCapitalize="off" value={input} onChange={event=>setInput(event.target.value)} disabled={result!==undefined}/></label><Button type="submit" variant="primary" disabled={!input.trim()||result!==undefined}>Check</Button></form>}
      {result!==undefined&&<><div className={`notice ${result?"success":"error"}`} role="status">{result?"Correct!":`The reading is ${kanaReading(char)}.`}</div><div><Button variant="primary" onClick={()=>{setIndex(i=>i+1);setInput("");setResult(undefined);}}>Next kana</Button></div></>}
    </>}
  </section>;
}

export function MatchGame({pairs,title="Match each pair",topic="Matching"}:{pairs:{id:string;left:string;right:string}[];title?:string;topic?:string}) {
  const {setProgress}=useProgress();
  const [order,setOrder]=useState<string[]>([]);
  const [selected,setSelected]=useState<string>();
  const [done,setDone]=useState<string[]>([]);
  const [notice,setNotice]=useState("");
  const [lastCorrect,setLastCorrect]=useState(true);
  function reset() {setOrder(shuffle(pairs.map(pair=>pair.id)));setSelected(undefined);setDone([]);setNotice("");}
  function match(id:string) {
    const pair=pairs.find(item=>item.id===selected);
    if(!pair)return;
    const correct=selected===id;
    if(correct)setDone(previous=>[...previous,id]);
    setProgress(p=>addAttempt(p,`match-${pair.id}`,topic,pair.left,correct));
    setNotice(correct?"Matched!":"Try a different pair.");
    setLastCorrect(correct);
    setSelected(undefined);
  }
  return <section className="panel narrow stack">
    <h2>{title}</h2>
    {!order.length?<div><Button variant="primary" onClick={reset}><Link2 size={17}/> Start matching</Button></div>:<>
      <p className="subtle">Select an item in the left column, then its match in the right.</p>
      <div className="two-grid"><div className="stack">{pairs.map(pair=><Button key={pair.id} aria-pressed={selected===pair.id} disabled={done.includes(pair.id)} className={selected===pair.id?"selected":""} onClick={()=>setSelected(pair.id)}><span lang="ja">{pair.left}</span></Button>)}</div><div className="stack">{order.map(id=><Button key={id} disabled={done.includes(id)||!selected} onClick={()=>match(id)}>{pairs.find(pair=>pair.id===id)?.right}</Button>)}</div></div>
      {notice&&<p className={`notice ${lastCorrect?"success":"error"}`} role="status">{done.length===pairs.length?"All pairs matched!":notice}</p>}
      <div><Button onClick={reset}>Reset pairs</Button></div>
    </>}
  </section>;
}

export function KanaStudio() {
  const [katakana,setKatakana]=useState(false);
  const [set,setSet]=useState<KanaSet>("Basics");
  const [selected,setSelected]=useState("あ");
  const [drill,setDrill]=useState<Drill>("Chart");
  const {progress}=useProgress();
  const source=kanaGroups[set];
  const glyph=script(selected,katakana);
  const clue=kanaClues[selected];
  const pairs=source.filter((char,i,a)=>a.findIndex(value=>kanaReading(value)===kanaReading(char))===i).slice(0,5).map(char=>({id:script(char,katakana),left:script(char,katakana),right:kanaReading(char)}));
  return <>
    <PageHead eyebrow="Writing system" title="Kana studio" description="Learn the Japanese sounds with charts, stroke order, and quick drills."/>
    <div className="tabs" role="group" aria-label="Writing system">{["Hiragana","Katakana"].map((name,index)=><Button key={name} aria-pressed={katakana===!!index} className={katakana===!!index?"selected":""} onClick={()=>setKatakana(!!index)}>{name}</Button>)}</div>
    <div className="tabs" role="group" aria-label="Kana activities">{drills.map(name=><Button key={name} aria-pressed={drill===name} className={drill===name?"selected":""} onClick={()=>setDrill(name)}>{name}</Button>)}</div>
    <div className="tabs" role="group" aria-label="Kana groups">{(Object.keys(kanaGroups) as KanaSet[]).map(name=><Button key={name} aria-pressed={set===name} className={set===name?"selected":""} onClick={()=>{setSet(name);setSelected(kanaGroups[name][0]??basics[0]);}}>{name}</Button>)}</div>
    {drill==="Chart"?<div className="layout-two">
      <section className="panel"><div className="kana-grid">{source.map(char=><button type="button" className={`kana-key ${selected===char?"active":""}`} key={char} onClick={()=>setSelected(char)} aria-pressed={selected===char} aria-label={`${script(char,katakana)} ${kanaReading(char)}`}><span lang="ja">{script(char,katakana)}</span>{progress.settings.romaji&&<small>{kanaReading(char)}</small>}</button>)}</div></section>
      <section className="panel kana-detail">
        <div className="flex-row spread"><div><span className="jp-big" lang="ja">{glyph}</span>{progress.settings.romaji&&<span className="subtle"> {kanaReading(selected)}</span>}</div><VoiceButton key={glyph} text={glyph}/></div>
        <StrokePad key={glyph} glyph={glyph}/>
        {clue&&!katakana&&<div className="mnemonic"><KanaMnemonics id={clue.picture}/><p><Copy value={clue}/></p></div>}
      </section>
    </div>:drill==="Matching"?<MatchGame key={`${katakana}-${set}`} pairs={pairs} title="Match kana to their readings" topic="Kana"/>:<KanaQuiz key={`${drill}-${set}-${katakana}`} source={source} katakana={katakana} speed={drill==="Speed quiz"}/>}
  </>;
}
