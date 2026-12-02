"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { LoaderCircle, RotateCcw, Volume2 } from "lucide-react";
import { asset, type Level } from "@/lib/paths";
import { getPack, type LevelPack, type Word } from "@/lib/data";
import { Copy, useProgress } from "./state";
import { Button } from "./ui/button";

export const plainJapanese = (text:string)=>text.replace(/\{([^{}|]+)\|[^{}|]+\}/gu,"$1");
export function VoiceButton({text,label="Play pronunciation",onUnavailable}:{text:string;label?:string;onUnavailable?:()=>void}) {
  const [error,setError] = useState(false);
  useEffect(()=>{
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.getVoices();
  },[]);
  function speak() {
    setError(false);
    const fallback = ()=>{setError(true);onUnavailable?.();};
    if (!("speechSynthesis" in window)) return fallback();
    const synth = window.speechSynthesis;
    const voice = synth.getVoices().find(item=>/^ja(?:-|$)/i.test(item.lang) && item.localService);
    if(!voice) return fallback();
    synth.cancel();
    const utterance=new SpeechSynthesisUtterance(plainJapanese(text));
    utterance.lang="ja-JP";
    utterance.voice=voice;
    utterance.rate=.86;
    utterance.onerror=event=>{if(event.error!=="interrupted"&&event.error!=="canceled")fallback();};
    synth.speak(utterance);
  }
  return <span className="voice-control"><button className="icon-button" type="button" aria-label={label} title={label} onClick={speak}><Volume2 size={18}/></button>{error&&<span className="notice" role="status">No offline Japanese voice is available on this device.</span>}</span>;
}
export function Japanese({text,lookup,reveal=false,className=""}:{text:string;lookup?:Word[];reveal?:boolean;className?:string}) {
  const {progress} = useProgress();
  const [selection,setSelection]=useState<string>();
  const [visible,setVisible]=useState(false);
  const tokens=text.split(/(\{[^{}|]+\|[^{}|]+\})/gu);
  const word=lookup?.find(entry=>entry.id===selection);
  return <div className={className}>
    <span className={`jp-line ${progress.settings.furigana||visible?"":"ruby-hidden"}`} lang="ja">{tokens.map((token,index)=>{
      const found=token.match(/^\{([^|]+)\|([^|]+)\}$/u);
      if(!found) return token;
      const [,ja,kana]=found;
      const ruby=<ruby>{ja}<rt>{kana}</rt></ruby>;
      const key=lookup?.find(entry=>entry.ja===ja&&entry.kana===kana) ?? lookup?.find(entry=>entry.ja===ja);
      return key?<button type="button" className="word-token" key={index} onClick={()=>setSelection(previous=>previous===key.id?undefined:key.id)}>{ruby}</button>:<span key={index}>{ruby}</span>;
    })}</span>
    {reveal&&<div><Button variant="quiet" aria-pressed={visible||progress.settings.furigana} disabled={progress.settings.furigana} onClick={()=>setVisible(!visible)}>{progress.settings.furigana?"Furigana shown":visible?"Hide furigana":"Show furigana"}</Button></div>}
    {word&&<p className="notice" role="status"><strong lang="ja">{word.ja} · {word.kana}</strong> <Copy value={word.meaning}/></p>}
  </div>;
}
export function PageHead({eyebrow,title,description,children}:{eyebrow?:string;title:string;description?:ReactNode;children?:ReactNode}) {
  return <header className="page-head">{eyebrow&&<div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description&&<p>{description}</p>}{children}</header>;
}
export function Loading({label="Loading study material…"}:{label?:string}) {
  return <section className="panel shimmer" role="status"><LoaderCircle aria-hidden size={18}/>{label}</section>;
}
export function PackGate({level,children}:{level:Level;children:(pack:LevelPack)=>ReactNode}) {
  const [loaded,setLoaded]=useState<{level:Level;pack?:LevelPack;error?:true}>();
  const [retry,setRetry]=useState(0);
  useEffect(()=>{
    let active=true;
    getPack(level).then(pack=>{if(active)setLoaded({level,pack});}).catch(()=>{if(active)setLoaded({level,error:true});});
    return ()=>{active=false;};
  },[level,retry]);
  if(!loaded||loaded.level!==level) return <Loading/>;
  if(!loaded.pack) return <section className="panel stack"><p>This study pack is unavailable. Connect to the internet once to load it.</p><div><Button onClick={()=>{setLoaded(undefined);setRetry(retry+1);}}>Try again</Button></div></section>;
  return children(loaded.pack);
}

let strokeRequest:Promise<Record<string,string[]>>|undefined;
export function StrokePad({glyph}:{glyph:string}) {
  const [parts,setParts]=useState<string[]>();
  const [mode,setMode]=useState<"replay"|"trace">("replay");
  const [version,setVersion]=useState(0);
  const canvas=useRef<HTMLCanvasElement>(null);
  const drawing=useRef<{id:number;x:number;y:number}|undefined>(undefined);
  useEffect(()=>{
    let active=true;
    strokeRequest ??= fetch(asset("data/strokes.json")).then(response=>{if(!response.ok)throw new Error("Stroke data unavailable");return response.json();});
    strokeRequest.then(data=>{if(active)setParts([...glyph].flatMap(char=>data[char]||[]));}).catch(()=>{strokeRequest=undefined;if(active)setParts([]);});
    return ()=>{active=false;};
  },[glyph]);
  function position(event:PointerEvent<HTMLCanvasElement>) {
    const box=event.currentTarget.getBoundingClientRect();
    return {x:(event.clientX-box.left)/box.width*300,y:(event.clientY-box.top)/box.height*300};
  }
  function start(event:PointerEvent<HTMLCanvasElement>) {
    if(drawing.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point=position(event);
    drawing.current={...point,id:event.pointerId};
    const context=event.currentTarget.getContext("2d");
    if(!context) return;
    context.fillStyle=getComputedStyle(event.currentTarget).color;
    context.beginPath();context.arc(point.x,point.y,3.8,0,Math.PI*2);context.fill();
  }
  function move(event:PointerEvent<HTMLCanvasElement>) {
    if(drawing.current?.id!==event.pointerId)return;
    const context=event.currentTarget.getContext("2d");
    if(!context) return;
    const point=position(event);
    context.strokeStyle=getComputedStyle(event.currentTarget).color;
    context.lineWidth=7.5;context.lineCap="round";
    context.beginPath();context.moveTo(drawing.current.x,drawing.current.y);context.lineTo(point.x,point.y);context.stroke();
    drawing.current={...point,id:event.pointerId};
  }
  function finish(event:PointerEvent<HTMLCanvasElement>) {
    if(drawing.current?.id===event.pointerId)drawing.current=undefined;
  }
  const chars=[...glyph];
  return <div className="stroke-block">
    <div className="stroke">
      {chars.length===1&&parts?.length?<svg viewBox="0 0 109 109" role="img" aria-label={`Stroke order for ${glyph}`} key={version}>
      {parts.map((part,index)=><path key={`g${index}`} d={part} className="guide-line"/>)}
      {mode==="replay"&&parts.map((part,index)=><path key={index} d={part} pathLength="1" className="actual" style={{animationDelay:`${index*.36}s`}}/>)}
      </svg>:<span className="stroke-guide" lang="ja">{glyph}</span>}
      {mode==="trace"&&<canvas ref={canvas} width={300} height={300} aria-label={`Trace ${glyph} with a mouse, stylus, or touch`} onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}/>}
    </div>
    <div className="flex-row stroke-buttons">
      <Button aria-pressed={mode==="replay"} onClick={()=>{setMode("replay");setVersion(n=>n+1);}}><RotateCcw size={15}/>Replay</Button>
      <Button aria-pressed={mode==="trace"} onClick={()=>setMode("trace")}>Trace it</Button>
      {mode==="trace"&&<Button variant="quiet" onClick={()=>canvas.current?.getContext("2d")?.clearRect(0,0,300,300)}>Clear drawing</Button>}
    </div>
    {chars.length>1&&<p className="subtle">Trace the combination together. Select a single kana to see its stroke order.</p>}
    {chars.length===1&&parts?.length===0&&<p className="subtle">Stroke-order animation is unavailable for this character. You can still trace its shape.</p>}
  </div>;
}

export function WordEntry({word,compact=false}:{word:Word;compact?:boolean}) {
  const {progress}=useProgress();
  return <article className={compact?"entry compact":"entry"}>
    <div className="flex-row spread"><h3 lang="ja">{word.ja} <small className="subtle">{word.kana}</small></h3><VoiceButton text={word.kana}/></div>
    {progress.settings.romaji&&<p className="subtle">{word.romaji}</p>}
    <p><Copy value={word.meaning}/></p>
    {word.example&&!compact&&<div className="entry-example"><Japanese text={word.example.ja}/><p><Copy value={word.example.translation}/></p>{word.example.tatoeba&&<a className="link-text" href={`https://tatoeba.org/sentences/show/${word.example.tatoeba}`}>Tatoeba contributors</a>}</div>}
  </article>;
}
