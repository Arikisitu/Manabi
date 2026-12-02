"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { Check, Clock3, RotateCcw } from "lucide-react";
import { type Question, type Option } from "@/lib/questions";
import { addAttempt } from "@/lib/progress";
import { Copy, useProgress } from "./state";
import { Japanese, VoiceButton } from "./study-ui";
import { Button } from "./ui/button";

export type Result = {question:Question; selection:number};
function OptionText({value}:{value:Option}) {
  return typeof value==="string"?<span lang="ja">{value}</span>:<Copy value={value}/>;
}
export function QuestionBox({question,selection,onAnswer,immediate=true}:{question:Question;selection?:number;onAnswer:(index:number)=>void;immediate?:boolean}) {
  const [transcript,setTranscript]=useState(false);
  const checked=selection!==undefined;
  return <div className="stack">
    <h2><Copy value={question.prompt}/></h2>
    {question.audio&&<div className="flex-row"><VoiceButton text={question.audio} label="Play Japanese audio" onUnavailable={()=>setTranscript(true)}/><Button variant="quiet" aria-pressed={transcript} onClick={()=>setTranscript(t=>!t)}>{transcript?"Hide transcript":"Show transcript"}</Button></div>}
    {(question.passage || (question.audio&&transcript))&&<div className="entry-example passage"><Japanese text={(question.passage??question.audio)!} reveal/></div>}
    {question.japanese&&<Japanese className="question-japanese" text={question.japanese}/>}
    <div className="quiz-options">{question.options.map((option,i)=><button className={`option ${checked&&immediate?(i===question.answer?"right":selection===i?"wrong":""):selection===i?"selected":""}`} type="button" key={i} disabled={checked} onClick={()=>onAnswer(i)}><span className="option-number">{i+1}</span><OptionText value={option}/></button>)}</div>
    {checked&&immediate&&<div role="status" className={`notice ${selection===question.answer?"success":"error"}`}><strong>{selection===question.answer?"Correct!":"The expected answer is highlighted."}</strong>{question.explanation&&<p><Copy value={question.explanation}/></p>}</div>}
  </div>;
}

export function QuizResults({results,total,onReset,title="Practice complete"}:{results:Result[];total:number;onReset:()=>void;title?:string}) {
  const correct=results.filter(row=>row.selection===row.question.answer).length;
  const topics=[...new Set(results.map(row=>row.question.topic))];
  const errors=results.filter(row=>row.selection!==row.question.answer);
  return <section className="panel narrow stack">
    <h2>{title}</h2><div className="result-score">{correct} / {total}</div>
    {results.length<total&&<p className="subtle">{total-results.length} unanswered</p>}
    <div className="flex-row">{topics.map(topic=>{
      const subset=results.filter(row=>row.question.topic===topic);
      return <span key={topic} className="row-tag">{topic} {subset.filter(row=>row.selection===row.question.answer).length}/{subset.length}</span>;
    })}</div>
    {!!errors.length&&<details><summary>Review {errors.length} {errors.length===1?"mistake":"mistakes"}</summary>{errors.map(({question,selection})=><div key={question.id} className="entry">
      <h3>{question.label}</h3><p>You chose <OptionText value={question.options[selection]}/></p><p>Expected <OptionText value={question.options[question.answer]}/></p>{question.explanation&&<p><Copy value={question.explanation}/></p>}
    </div>)}</details>}
    <div className="flex-row"><Button variant="primary" onClick={onReset}><RotateCcw size={16}/> Try again</Button><Link href="/progress" className="btn secondary">View progress</Link></div>
  </section>;
}

export function Quiz({factory,title,seconds,exam=false}:{factory:()=>Question[];title:string;seconds?:number;exam?:boolean}) {
  const {setProgress}=useProgress();
  const [questions,setQuestions]=useState<Question[]>([]);
  const [results,setResults]=useState<Result[]>([]);
  const [index,setIndex]=useState(0);
  const [selection,setSelection]=useState<number>();
  const answered=useRef(false);
  const [deadline,setDeadline]=useState<number>();
  const [current,setCurrent]=useState(0);
  useEffect(()=>{if(!deadline)return;const interval=setInterval(()=>setCurrent(Date.now()),200);return()=>clearInterval(interval);},[deadline]);
  const remaining=deadline?Math.max(0,Math.ceil((deadline-current)/1000)):undefined;
  const complete=questions.length>0&&(index>=questions.length||remaining===0);
  function start() {
    const now=Date.now();
    setQuestions(factory());setResults([]);setIndex(0);setSelection(undefined);answered.current=false;setCurrent(now);setDeadline(seconds?now+seconds*1000:undefined);
  }
  function answer(value:number) {
    if(answered.current||complete)return;
    answered.current=true;
    const question=questions[index];
    setSelection(value);setResults(rows=>[...rows,{question,selection:value}]);
    setProgress(p=>addAttempt(p,question.id,question.topic,question.label,value===question.answer));
  }
  if(!questions.length)return <section className="panel narrow stack"><h2>{title}</h2><p className="subtle">{exam?"Answer the questions and review mistakes at the end. Scores reflect this practice set.":seconds?`Try to answer as many as you can in ${seconds} seconds.`:"Answer a short set and review what you missed."}</p><div><Button variant="primary" onClick={start}>{seconds&&<Clock3 size={16}/>}Start practice</Button></div></section>;
  if(complete) return <QuizResults results={results} total={questions.length} onReset={start} title={remaining===0?"Time’s up":exam?"Mock test complete":"Practice complete"}/>;
  return <section className="panel narrow">
    <div className="quiz-progress"><span>Question {index+1} of {questions.length} · {questions[index].topic}</span>{remaining!==undefined&&<strong>{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,"0")}</strong>}</div>
    <progress className="progress-track" aria-label="Questions completed" value={index+Number(selection!==undefined)} max={questions.length}/>
    <QuestionBox key={questions[index].id} question={questions[index]} selection={selection} onAnswer={answer} immediate={!exam}/>
    <div className="quiz-controls"><Button variant="primary" disabled={selection===undefined} onClick={()=>{answered.current=false;setIndex(n=>n+1);setSelection(undefined);}}>{index===questions.length-1?<><Check size={16}/>Finish</>:"Next question"}</Button></div>
  </section>;
}
