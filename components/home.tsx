"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BookOpen, CalendarDays, Check, ChevronRight, Clock3, Flame, GraduationCap, Layers3, Sparkles, Target, Zap } from "lucide-react";
import { asset, levelDetails, levels } from "@/lib/paths";
import { localDay, streak } from "@/lib/progress-state";
import { counts } from "@/lib/catalog";
import { Copy, useProgress } from "./state";

export function LevelCards() {
  const {progress} = useProgress();
  return <div className="level-grid">
    {levels.map(level=>{
      const detail=levelDetails[level];
      const total=counts[level];
      const completed=Object.keys(progress.completed).filter(id=>id.startsWith(level+"-")).length;
      return <Link prefetch={false} className={`level-card tint-${detail.tint}`} key={level} href={`/learn/${level}`}>
        <div className="level-card-top"><span className="level-pill">JLPT {level.toUpperCase()}</span><span className="level-jp" lang="ja" aria-hidden="true">{detail.symbol}</span></div>
        <h3>{detail.name}</h3><p>{detail.subtitle}</p>
        <div className="level-bottom"><span>{completed? `${completed} / ${total} lessons`:level==="n5"?`${total} lessons`:"Starter unit"}</span><ChevronRight size={18}/></div>
        <progress className="level-progress" max={total} value={completed} aria-label={`${level.toUpperCase()} lessons completed`}/>
      </Link>;
    })}
  </div>;
}
function XpCount({value}:{value:number}) {
  const prior=useRef(0);
  const [display,setDisplay]=useState(0);
  useEffect(()=>{
    const start=prior.current;
    prior.current=value;
    if(start===value||window.matchMedia("(prefers-reduced-motion: reduce)").matches){setDisplay(value);return;}
    let frame=0;
    const began=performance.now();
    function tick(now:number) {
      const part=Math.min(1,(now-began)/320);
      setDisplay(Math.round(start+(value-start)*(1-(1-part)**3)));
      if(part<1)frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[value]);
  return <><span aria-hidden="true">{display}</span><span className="sr-only">{value}</span></>;
}

export function Home() {
  const {progress} = useProgress();
  const xp = progress.days[localDay()]?.xp ?? 0;
  const run = streak(progress.days);
  const reviews = Object.values(progress.cards).filter(card=>Date.parse(card.due)<=Date.now()).length;
  const allXp = Object.values(progress.days).reduce((total,day)=>total+day.xp,0);
  const start = progress.lastLesson ?? (progress.placement?`/learn/${progress.placement}`:"/learn/n5/first-hello");
  return <>
    <section className="hero">
      <div className="hero-content">
        <div className="hero-kicker"><span/> YOUR JAPANESE STUDY SPACE</div>
        <h1>Learn Japanese,<br/><em>at your pace.</em></h1>
        <p><Copy value={{en:"From your first kana to JLPT N1. Learn in English and Hinglish, one lesson at a time.",hinglish:"Apne pehle kana se JLPT N1 tak. Har lesson apni pace par seekho."}}/></p>
        <div className="hero-actions">
          <Link prefetch={false} href={start} className="btn primary"><BookOpen size={19}/>{progress.lastLesson?"Continue learning":progress.placement?"Start at recommended level":"Start from zero"}</Link>
          <Link prefetch={false} href="/placement" className="btn secondary"><Target size={18}/>Placement test</Link>
        </div>
        <div className="hero-meta"><Check size={16}/><span>Free forever</span><span className="meta-dot"/><span>No account needed</span></div>
      </div>
      <div className="hero-art">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("images/kyoto.webp")} srcSet={`${asset("images/kyoto-small.webp")} 680w, ${asset("images/kyoto.webp")} 1100w`} sizes="(max-width: 660px) 100vw, (max-width: 890px) 50vw, 42vw" alt="" fetchPriority="high" width="1100" height="524"/>
        <div className="hero-stamp" aria-hidden="true" lang="ja"><span>日本語</span><small>にほんご</small></div>
      </div>
    </section>
    <section className="stats-grid" aria-label="Study stats">
      <Link prefetch={false} className="stat-card" href="/progress"><span className={`stat-icon stat-flame ${run?"flame-lit":""}`}><Flame size={22}/></span><span><small>Current streak</small><strong>{run} {run===1?"day":"days"}</strong></span><ChevronRight size={17} className="stat-chevron"/></Link>
      <Link prefetch={false} className="stat-card" href="/progress"><span className="stat-icon stat-xp"><Zap size={22}/></span><span><small>Today’s XP</small><strong><XpCount value={xp}/> <i>/ {progress.settings.goal} XP</i></strong></span><ChevronRight size={17} className="stat-chevron"/></Link>
      <Link prefetch={false} className="stat-card" href="/practice/flashcards"><span className="stat-icon stat-review"><Layers3 size={22}/></span><span><small>Flashcards due</small><strong>{reviews} <i>{reviews===1?"card":"cards"}</i></strong></span><ChevronRight size={17} className="stat-chevron"/></Link>
    </section>
    <section className="page-section" aria-labelledby="your-path">
      <div className="section-heading"><div><h2 id="your-path">Your learning path</h2><p>Build from the basics to advanced Japanese.</p></div><Link prefetch={false} className="section-link" href="/learn">View curriculum <ChevronRight size={17}/></Link></div>
      <LevelCards/>
    </section>
    <section className="page-section" aria-labelledby="quick-study">
      <div className="section-heading"><div><h2 id="quick-study">A little practice goes a long way</h2><p>Pick an activity for your next study session.</p></div></div>
      <div className="tool-grid">
        <Link prefetch={false} href="/kana" className="tool-card"><span className="tool-icon tint-rose"><Sparkles size={24}/></span><div><h3>Kana studio</h3><p>Read, listen to, and trace kana.</p></div><ChevronRight size={18}/></Link>
        <Link prefetch={false} href="/practice" className="tool-card"><span className="tool-icon tint-green"><Clock3 size={24}/></span><div><h3>Quick practice</h3><p>Fit a short drill into your day.</p></div><ChevronRight size={18}/></Link>
        <Link prefetch={false} href="/mock" className="tool-card"><span className="tool-icon tint-violet"><GraduationCap size={24}/></span><div><h3>Mock tests</h3><p>Try a JLPT-style practice set.</p></div><ChevronRight size={18}/></Link>
      </div>
    </section>
    {!!allXp&&<p className="subtle home-foot"><CalendarDays size={16}/> {allXp} XP earned since you started.</p>}
  </>;
}
