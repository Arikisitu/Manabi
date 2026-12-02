"use client";

import Link from "next/link";
import { BookOpen, Check, Clock3, GitCompareArrows, Headphones, Keyboard, Layers3, Link2, ListChecks, PenLine, Puzzle, RotateCcw, SquarePen, Zap } from "lucide-react";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Rating, type Grade } from "ts-fsrs";
import { practiceTitles, modes, type PracticeMode } from "@/lib/catalog";
import { choiceFromWord, makeQuestions, sentences, shuffle, verbForms, verbs, type VerbForm } from "@/lib/questions";
import { addAttempt, matchesAnswer, reviewCard } from "@/lib/progress";
import { levels, type Level } from "@/lib/paths";
import { type LevelPack, type Word } from "@/lib/data";
import { Copy, useProgress } from "./state";
import { Japanese, PackGate, PageHead, VoiceButton } from "./study-ui";
import { Button } from "./ui/button";
import { MatchGame } from "./kana";
import { Quiz } from "./quiz";

const details = {
  flashcards:{Icon:Layers3,description:"Review vocabulary with spaced repetition.",tint:"green"},
  "multiple-choice":{Icon:ListChecks,description:"Pick the meaning of a Japanese word.",tint:"violet"},
  typing:{Icon:Keyboard,description:"Type an answer in romaji or kana.",tint:"lime"},
  "sentence-builder":{Icon:Puzzle,description:"Arrange Japanese words in order.",tint:"gold"},
  "fill-blank":{Icon:PenLine,description:"Choose a particle or ending that fits.",tint:"green"},
  kanji:{Icon:BookOpen,description:"Recognize kanji readings.",tint:"rose"},
  listening:{Icon:Headphones,description:"Listen to Japanese and check what you heard.",tint:"violet"},
  matching:{Icon:Link2,description:"Pair Japanese words with their meanings.",tint:"lime"},
  timed:{Icon:Zap,description:"Answer as many as you can in 60 seconds.",tint:"gold"},
  conjugation:{Icon:GitCompareArrows,description:"Turn dictionary verbs into nine useful forms.",tint:"rose"},
} as const;

export function PracticeHub() {
  return <><PageHead eyebrow="Study tools" title="Practice" description="Choose a quick drill, review cards that are due, or focus on a skill you want to improve."/>
    <div className="tool-grid">{modes.map(mode=>{
      const {Icon,description,tint}=details[mode];
      return <Link className="tool-card" href={`/practice/${mode}`} key={mode}><span className={`tool-icon tint-${tint}`}><Icon size={22}/></span><div><h3>{practiceTitles[mode]}</h3><p>{description}</p></div></Link>;
    })}</div>
  </>;
}
export function LevelPicker({level,onChange}:{level:Level;onChange:(level:Level)=>void}) {
  return <div className="tabs" role="group" aria-label="JLPT level">{levels.map(value=><Button key={value} className={level===value?"selected":""} aria-pressed={level===value} onClick={()=>onChange(value)}>{value.toUpperCase()}</Button>)}</div>;
}

function Flashcards({pack}:{pack:LevelPack}) {
  const {progress,setProgress}=useProgress();
  const [queue,setQueue]=useState<Word[]>();
  const [index,setIndex]=useState(0);
  const [flipped,setFlipped]=useState(false);
  const reduced=useReducedMotion();
  const now=Date.now();
  const due=pack.vocab.filter(word=>progress.cards[word.id]&&Date.parse(progress.cards[word.id].due)<=now).sort((a,b)=>Date.parse(progress.cards[a.id].due)-Date.parse(progress.cards[b.id].due));
  const fresh=pack.vocab.filter(word=>!progress.cards[word.id]);
  const source=queue?.[index];
  function start(learn:boolean) {
    setQueue((learn?[...due,...fresh]:due).slice(0,12));setIndex(0);setFlipped(false);
  }
  function rate(rating:Grade) {
    if(!source||!flipped)return;
    setProgress(p=>reviewCard(p,source.id,rating));
    setIndex(value=>value+1);setFlipped(false);
  }
  return <section className="panel narrow stack"><h2>FSRS flashcards</h2>
    {queue===undefined?<><p><strong>{due.length}</strong> due now · <strong>{fresh.length}</strong> new words</p><p className="subtle">Reveal the meaning and rate your recall. Your next review adapts to each rating.</p><div className="flex-row"><Button variant="primary" onClick={()=>start(true)} disabled={!due.length&&!fresh.length}>Start study</Button><Button onClick={()=>start(false)} disabled={!due.length}>Review due cards</Button></div></>:!source?<><h3>Session complete</h3><p>Reviewed {index} cards. Your next review dates are saved on this device.</p><div><Button variant="primary" onClick={()=>setQueue(undefined)}>Back to decks</Button></div></>:<>
      <p className="subtle">Card {index+1} of {queue.length}</p>
      <motion.button key={`${source.id}-${flipped}`} className="flashcard" type="button" aria-label={flipped?"Show front of flashcard":"Reveal flashcard meaning"} onClick={()=>setFlipped(value=>!value)} initial={reduced?false:{rotateX:-14,opacity:.66}} animate={{rotateX:0,opacity:1}}>
        <div>{flipped?<><h3><Copy value={source.meaning}/></h3><p lang="ja">{source.ja} · {source.kana}</p>{progress.settings.romaji&&<p className="subtle">{source.romaji}</p>}</>:<><div className="jp-big" lang="ja">{source.ja}</div><small>Tap to reveal</small></>}</div>
      </motion.button>
      {flipped&&<><VoiceButton text={source.kana}/><div className="flex-row">{([[Rating.Again,"Again"],[Rating.Hard,"Hard"],[Rating.Good,"Good"],[Rating.Easy,"Easy"]] as const).map(([rating,label])=><Button key={label} variant={rating===Rating.Good?"primary":"secondary"} onClick={()=>rate(rating)}>{label}</Button>)}</div></>}
    </>}
  </section>;
}

function Typing({pack}:{pack:LevelPack}) {
  const {setProgress}=useProgress();
  const [words,setWords]=useState<Word[]>();
  const [index,setIndex]=useState(0);
  const [score,setScore]=useState(0);
  const [input,setInput]=useState("");
  const [result,setResult]=useState<boolean>();
  const word=words?.[index];
  function start() {setWords(shuffle(pack.vocab).slice(0,8));setIndex(0);setScore(0);setResult(undefined);setInput("");}
  return <section className="panel narrow stack"><h2>Type the reading</h2>
    {!words?<><p>Answer in kana or romaji. Eight words per round.</p><div><Button variant="primary" onClick={start}>Start typing</Button></div></>:!word?<><div className="result-score">{score} / {words.length}</div><div><Button variant="primary" onClick={start}>Try again</Button></div></>:<>
    <p className="subtle">Word {index+1} of {words.length}</p><div className="jp-big" lang="ja">{word.ja}</div><p><Copy value={word.meaning}/></p>
    <form className="stack" onSubmit={event=>{event.preventDefault();if(result!==undefined||!input.trim())return;const yes=matchesAnswer(input,[word.kana,word.romaji,word.ja]);setResult(yes);if(yes)setScore(n=>n+1);setProgress(p=>addAttempt(p,`type-${word.id}`,"Vocabulary",word.ja,yes));}}>
      <label className="field"><span>Japanese reading</span><input value={input} onChange={event=>setInput(event.target.value)} disabled={result!==undefined} autoCapitalize="off" autoComplete="off"/></label>
      {result===undefined&&<div><Button type="submit" variant="primary" disabled={!input.trim()}>Check answer</Button></div>}
    </form>
    {result!==undefined&&<><p className={`notice ${result?"success":"error"}`} role="status">{result?"Correct!":<>Expected <span lang="ja">{word.kana}</span> ({word.romaji}).</>}</p><div><Button variant="primary" onClick={()=>{setIndex(n=>n+1);setInput("");setResult(undefined);}}>Next word</Button></div></>}
    </>}
  </section>;
}

function SentenceBuilder() {
  const {setProgress}=useProgress();
  const [index,setIndex]=useState(0);
  const [tray,setTray]=useState([1,3,0,4,2]);
  const [picked,setPicked]=useState<number[]>([]);
  const [result,setResult]=useState<boolean>();
  const current=sentences[index];
  const update=(id:number,at?:number)=>{
    if(result!==undefined||!tray.includes(id))return;
    setPicked(list=>{
      const next=list.filter(item=>item!==id);
      next.splice(at===undefined?next.length:Math.min(at,next.length),0,id);
      return next;
    });
  };
  function advance() {
    const next=(index+1)%sentences.length;
    setIndex(next);setTray(shuffle(sentences[next].chunks.map((_,i)=>i)));setPicked([]);setResult(undefined);
  }
  return <section className="panel narrow stack"><h2>Build the sentence</h2><p><Copy value={current.meaning}/></p><p className="subtle">Tap tokens in order or drag them into the answer area. Tap an answer token to remove it.</p>
    <div className="token-area" aria-label="Answer tokens" onDragOver={event=>event.preventDefault()} onDrop={event=>{event.preventDefault();const value=event.dataTransfer.getData("text/plain");if(value)update(Number(value));}}>
      {!picked.length&&<span className="subtle">Place words here</span>}
      {picked.map((id,i)=><button className="btn selected" type="button" key={id} lang="ja" disabled={result!==undefined} draggable={result===undefined} onDragStart={event=>event.dataTransfer.setData("text/plain",String(id))} onDragOver={event=>event.preventDefault()} onDrop={event=>{event.preventDefault();event.stopPropagation();const value=event.dataTransfer.getData("text/plain");if(value)update(Number(value),i);}} onClick={()=>setPicked(list=>list.filter(item=>item!==id))}>{current.chunks[id]}</button>)}
    </div>
    <div className="flex-row">{tray.filter(id=>!picked.includes(id)).map(id=><button className="btn secondary" type="button" lang="ja" key={id} draggable={result===undefined} onDragStart={event=>event.dataTransfer.setData("text/plain",String(id))} onClick={()=>update(id)}>{current.chunks[id]}</button>)}</div>
    {result===undefined?<div><Button variant="primary" disabled={picked.length!==tray.length} onClick={()=>{const yes=picked.every((value,i)=>value===i);setResult(yes);setProgress(p=>addAttempt(p,`sentence-${index}`,"Grammar",current.meaning.en,yes));}}><Check size={16}/> Check sentence</Button></div>:<>
      <p className={`notice ${result?"success":"error"}`} role="status">{result?"Correct!":<>Expected <span lang="ja">{current.chunks.join("")}。</span></>}</p><div><Button variant="primary" onClick={advance}>Next sentence</Button></div>
    </>}
  </section>;
}
function Conjugation() {
  const {setProgress}=useProgress();
  const [index,setIndex]=useState(0);
  const [form,setForm]=useState<VerbForm>(verbForms[0]);
  const [input,setInput]=useState("");
  const [checked,setChecked]=useState<boolean>();
  const verb=verbs[index];
  const answer=verb.forms[verbForms.indexOf(form)];
  const kanaStems:Record<string,string>={食:"た",見:"み",書:"か",読:"よ",話:"はな",行:"い",待:"ま",来:form==="Polite (ます)"||form==="て-form"||form==="Past (た)"?"き":form==="Conditional (ば)"?"く":"こ"};
  const spoken=answer.replace(/^[食見書読話行待来]/u,char=>kanaStems[char]);
  return <section className="panel narrow stack"><h2>Verb conjugation</h2>
    <label className="field"><span>Choose a conjugation</span><select value={form} onChange={event=>{setForm(event.target.value as VerbForm);setChecked(undefined);setInput("");}}>{verbForms.map(item=><option key={item}>{item}</option>)}</select></label>
    <div><div className="jp-big" lang="ja">{verb.word}</div><p className="subtle"><span lang="ja">{verb.kana}</span> · {verb.type} · <Copy value={verb.meaning}/></p></div>
    <form className="stack" onSubmit={event=>{event.preventDefault();if(checked!==undefined||!input.trim())return;const yes=matchesAnswer(input,[answer,spoken]);setChecked(yes);setProgress(p=>addAttempt(p,`verb-${index}-${form}`,"Conjugation",`${verb.word} · ${form}`,yes));}}>
      <label className="field"><span>Conjugated form (kana, kanji, or romaji)</span><input value={input} disabled={checked!==undefined} onChange={event=>setInput(event.target.value)} autoComplete="off" autoCapitalize="off"/></label>
      {checked===undefined&&<div><Button variant="primary" type="submit" disabled={!input.trim()}>Check conjugation</Button></div>}
    </form>
    {checked!==undefined&&<p role="status" className={`notice ${checked?"success":"error"}`}>{checked?"Correct!":<>Expected <span lang="ja">{answer} · {spoken}</span></>}</p>}
    <div><Button onClick={()=>{setIndex(n=>(n+1)%verbs.length);setChecked(undefined);setInput("");}}><RotateCcw size={16}/> Next verb</Button></div>
  </section>;
}

export function PracticePage({mode,startLevel="n5"}:{mode:PracticeMode;startLevel?:Level}) {
  const [level,setLevel]=useState<Level>(startLevel);
  const global=mode==="sentence-builder"||mode==="conjugation";
  return <><Link href="/practice" className="link-text">All practice</Link><PageHead eyebrow="Practice" title={practiceTitles[mode]} description={details[mode].description}/>
    {!global&&<LevelPicker level={level} onChange={setLevel}/>}
    {mode==="sentence-builder"?<SentenceBuilder/>:mode==="conjugation"?<Conjugation/>:<PackGate level={level}>{pack=>{
      if(mode==="flashcards")return <Flashcards key={level} pack={pack}/>;
      if(mode==="typing")return <Typing key={level} pack={pack}/>;
      if(mode==="matching")return <MatchGame key={level} pairs={pack.vocab.filter((word,i,all)=>all.findIndex(entry=>entry.meaning.en===word.meaning.en)===i).slice(0,5).map(word=>({id:word.id,left:word.ja,right:word.meaning.en}))} title="Match words and meanings" topic="Vocabulary"/>;
      const kind=mode==="fill-blank"?"grammar":mode==="kanji"?"kanji":mode==="listening"?"listening":"vocabulary";
      return <Quiz key={`${level}-${mode}`} factory={()=>mode==="timed"?shuffle(pack.vocab).slice(0,12).map(word=>choiceFromWord(word,pack.vocab)):makeQuestions(pack,kind)} seconds={mode==="timed"?60:undefined} title={practiceTitles[mode]}/>;
    }}</PackGate>}
  </>;
}
