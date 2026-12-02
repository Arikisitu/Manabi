"use client";

import Link from "next/link";
import { useState, useRef } from "react";
import { ArrowUpRight, ClipboardCheck, GraduationCap } from "lucide-react";
import { getPack } from "@/lib/data";
import { makeQuestions, shuffle, type Question } from "@/lib/questions";
import { levels, levelDetails, type Level } from "@/lib/paths";
import { addAttempt } from "@/lib/progress";
import { useProgress } from "./state";
import { Button } from "./ui/button";
import { QuestionBox, Quiz, type Result } from "./quiz";
import { PackGate, PageHead } from "./study-ui";

type Pools=Record<Level,Question[]>;
const length=24;

export function Assessment({level}:{level?:Level}) {
  return <>
    <PageHead eyebrow="Assessment" title={level?`${level.toUpperCase()} mock test`:"JLPT-style mock tests"} description={level?"Try a practice set with vocabulary, grammar, reading, and listening.":"Choose a level and see what you can already answer."}/>
    {level?<><div className="tabs"><Link href="/mock" className="link-text">All mock tests</Link></div><PackGate level={level}>{pack=><Quiz exam title={`Start ${level.toUpperCase()} practice set`} factory={()=>makeQuestions(pack)}/>}</PackGate></>:<div className="tool-grid">
      {levels.map(code=><Link key={code} href={`/mock/${code}`} className="tool-card"><span className={`tool-icon tint-${levelDetails[code].tint}`}><GraduationCap size={22}/></span><span><h3>{code.toUpperCase()} · {levelDetails[code].milestone}</h3><p>Section scores and mistake review</p></span></Link>)}
    </div>}
  </>;
}

export function Placement() {
  const {setProgress}=useProgress();
  const [pools,setPools]=useState<Pools>();
  const [question,setQuestion]=useState<{level:Level;value:Question}>();
  const [results,setResults]=useState<(Result&{level:Level})[]>([]);
  const [estimated,setEstimated]=useState(0);
  const [recommendation,setRecommendation]=useState<Level>();
  const [selection,setSelection]=useState<number>();
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState(false);
  const lock=useRef(false);

  function pick(source:Pools,ability:number,used:readonly string[]) {
    const band=Math.min(4,Math.max(0,Math.round(ability)));
    const byDistance=[...levels].sort((a,b)=>Math.abs(levels.indexOf(a)-band)-Math.abs(levels.indexOf(b)-band));
    for(const level of byDistance){
      const next=source[level].find(item=>!used.includes(item.id));
      if(next)return {level,value:next};
    }
  }
  async function start() {
    if(loading)return;
    setLoading(true);setError(false);
    try{
      const packs=await Promise.all(levels.map(getPack));
      const prepared=Object.fromEntries(packs.map(pack=>[pack.level,shuffle(makeQuestions(pack)).filter(item=>!item.audio)])) as Pools;
      setPools(prepared);setQuestion(pick(prepared,0,[]));setResults([]);setEstimated(0);setSelection(undefined);setRecommendation(undefined);lock.current=false;
    }catch{setError(true);}finally{setLoading(false);}
  }
  function submit(value:number) {
    if(!question||lock.current)return;
    lock.current=true;
    const correct=value===question.value.answer;
    const difficulty=levels.indexOf(question.level);
    const prediction=1/(1+Math.exp(difficulty-estimated));
    setEstimated(Math.max(-.75,Math.min(4.6,estimated+(Number(correct)-prediction)*.92)));
    setSelection(value);
    setResults(rows=>[...rows,{question:question.value,selection:value,level:question.level}]);
    setProgress(p=>addAttempt(p,`placement-${question.value.id}`,question.value.topic,question.value.label,correct));
  }
  function next() {
    if(!pools)return;
    const more=results.length<length?pick(pools,estimated,results.map(row=>row.question.id)):undefined;
    if(more){setQuestion(more);setSelection(undefined);lock.current=false;return;}
    const best=levels[Math.max(0,Math.min(4,Math.round(estimated-.2)))];
    setRecommendation(best);
    setProgress(p=>({...p,placement:best}));
  }
  return <>
    <PageHead eyebrow="Find your level" title="Placement test" description="Answer 24 questions. The difficulty adjusts based on how you answer, and you’ll get a suggested path."/>
    {!question?<section className="panel narrow stack"><span className="tool-icon tint-green"><ClipboardCheck size={26}/></span><h2>Find a starting point</h2><p className="subtle">You’ll see vocabulary, grammar, kanji, and reading. Choose your best guess when you’re unsure.</p><div className="flex-row"><Button variant="primary" disabled={loading} onClick={start}>{loading?"Loading questions…":"Start placement test"}</Button><Link className="btn secondary" href="/learn/n5/first-hello">Start from zero</Link></div>{error&&<p className="notice error" role="alert">Some questions couldn’t load. Try again when you’re connected.</p>}</section>:recommendation?<section className="panel narrow stack">
      <div className="eyebrow">Suggested starting point</div><div className="result-score">{recommendation.toUpperCase()} · {levelDetails[recommendation].milestone}</div>
      <p>You answered {results.filter(row=>row.selection===row.question.answer).length} of {results.length} questions correctly. You can choose any level.</p>
      <div className="flex-row"><Link className="btn primary" href={`/learn/${recommendation}`}>Open your learning path <ArrowUpRight size={16}/></Link><Button onClick={start} disabled={loading}>Retake test</Button></div>
    </section>:<section className="panel narrow">
      <div className="quiz-progress"><span>Question {Math.min(length,results.length+Number(selection===undefined))} of {length}</span><span>{question.level.toUpperCase()}</span></div><progress className="progress-track" max={length} value={results.length} aria-label="Placement questions answered"/>
      <QuestionBox key={question.value.id} question={question.value} selection={selection} onAnswer={submit} immediate={false}/>
      <div className="quiz-controls"><Button variant="primary" onClick={next} disabled={selection===undefined}>{results.length===length?"See recommendation":"Next question"}</Button></div>
    </section>}
  </>;
}
