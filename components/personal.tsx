"use client";

import Link from "next/link";
import { BarChart3, CalendarDays, Check, Download, Flame, Target, Trophy, Upload, Zap } from "lucide-react";
import { useState, type ChangeEvent } from "react";
import { asset, levels, type Level } from "@/lib/paths";
import { localDay, readProgress, streak, type Progress, type Settings } from "@/lib/progress";
import { useProgress } from "./state";
import { PageHead } from "./study-ui";
import { Button } from "./ui/button";

export function ProgressPage() {
  const {progress,ready}=useProgress();
  const now=new Date();
  const today=localDay(now);
  const xp=Object.values(progress.days).reduce((sum,day)=>sum+day.xp,0);
  const completed=Object.keys(progress.completed).length;
  const days=Array.from({length:56},(_,index)=>{
    const date=new Date(now);date.setDate(now.getDate()-55+index);return localDay(date);
  });
  const isWeek=new Date(now); isWeek.setDate(now.getDate()-6);
  const weekly=Object.entries(progress.days).filter(([key])=>key>=localDay(isWeek)&&key<=today).reduce((sum,[,value])=>sum+value.xp,0);
  const run=streak(progress.days,now);
  const actualGoal=progress.settings.goal;
  const totalAttempts=Object.values(progress.attempts);
  const stats=Object.fromEntries([...new Set(totalAttempts.map(entry=>entry.topic))].map(topic=>{
    const rows=totalAttempts.filter(entry=>entry.topic===topic);
    return [topic,{total:rows.reduce((n,item)=>n+item.total,0),correct:rows.reduce((n,item)=>n+item.correct,0)}];
  }));
  const weak=totalAttempts.filter(entry=>entry.correct<entry.total).sort((a,b)=>b.total-b.correct-(a.total-a.correct)).slice(0,8);
  const badges=[{label:"First lesson",earned:completed>0},{label:"Three-day streak",earned:run>=3},{label:"100 XP",earned:xp>=100},{label:"Card collector",earned:Object.keys(progress.cards).length>=10},{label:"N5 path complete",earned:Object.keys(progress.completed).filter(id=>id.startsWith("n5-")).length>=30}];
  return <>
    <PageHead eyebrow="Study history" title="My progress" description="See recent study activity, accuracy, and what to review next."/>
    <div className="three-grid personal-stats">
      <section className="panel"><span className="stat-icon stat-xp"><Zap size={21}/></span><strong>{xp} XP</strong><p>Total earned · Study level {1+Math.floor(xp/100)}</p></section>
      <section className="panel"><span className="stat-icon stat-flame"><Flame size={21}/></span><strong>{run} {run===1?"day":"days"}</strong><p>Current streak</p></section>
      <section className="panel"><span className="stat-icon stat-review"><Target size={21}/></span><strong>{completed}</strong><p>Lessons completed</p></section>
    </div>
    <div className="layout-two page-section">
      <div className="stack">
        <section className="panel"><h2 className="flex-row"><CalendarDays size={21}/> Study activity</h2><p className="subtle">Last 8 weeks</p><div className="heatmap" aria-label="Daily study activity over the last eight weeks">{ready&&days.map(day=>{
          const n=progress.days[day]?.xp??0;return <span key={day} data-strength={n>=actualGoal?3:n>=Math.ceil(actualGoal/2)?2:n?1:0} title={`${day} · ${n} XP`} aria-label={`${day}: ${n} XP`}/>;
        })}</div><p className="subtle">{weekly} / {actualGoal*7} XP in the past 7 days</p><progress className="progress-track" max={actualGoal*7} value={Math.min(weekly,actualGoal*7)} aria-label="Weekly XP"/></section>
        <section className="panel"><h2 className="flex-row"><BarChart3 size={21}/> Accuracy by topic</h2>
          {totalAttempts.length?Object.entries(stats).map(([topic,row])=><div className="entry" key={topic}><div className="flex-row spread"><strong>{topic}</strong><span>{Math.round(row.correct/row.total*100)}% ({row.correct}/{row.total})</span></div><progress className="progress-track" max={row.total} value={row.correct} aria-label={`${topic} accuracy`}/></div>):<p className="subtle">Answer a practice question to begin tracking accuracy.</p>}
        </section>
      </div>
      <div className="stack">
        <section className="panel"><h2 className="flex-row"><Trophy size={21}/> Achievements</h2>{badges.map(badge=><div className="list-row" key={badge.label}>{badge.earned?<Check size={18}/>:<Trophy size={18} className="subtle"/>}<div>{badge.label}<br/><small>{badge.earned?"Earned":"In progress"}</small></div></div>)}</section>
        <section className="panel"><h2>Items to review</h2>{weak.length?weak.map((item,i)=><div className="entry" key={i}><strong>{item.label}</strong><p className="subtle">{item.topic} · {item.correct}/{item.total} correct</p></div>):<><img className="progress-mascot" src={asset("images/mascot.svg")} alt=""/><p className="subtle">Missed questions will appear here.</p></>}<Link className="link-text" href="/practice">Go to practice</Link></section>
      </div>
    </div>
  </>;
}

export function SettingsPage() {
  const {progress,setProgress,durable}=useProgress();
  const {settings}=progress;
  const [pending,setPending]=useState<Progress>();
  const [notice,setNotice]=useState("");
  const [offline,setOffline]=useState("");
  const [level,setLevel]=useState<Level>("n5");
  const change=<K extends keyof Settings>(key:K,value:Settings[K])=>setProgress(p=>({...p,settings:{...p.settings,[key]:value}}));
  function download() {
    const url=URL.createObjectURL(new Blob([JSON.stringify(progress,null,2)],{type:"application/json"}));
    const anchor=document.createElement("a");anchor.href=url;anchor.download=`manabi-progress-${localDay()}.json`;anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    setNotice("Backup downloaded.");
  }
  async function load(event:ChangeEvent<HTMLInputElement>) {
    const file=event.target.files?.[0];event.target.value="";
    if(!file)return;
    setPending(undefined);
    try {
      const state=file.size<=4*1024*1024?readProgress(await file.text()):null;
      if(!state){setNotice("This isn’t a valid Manabi progress file.");return;}
      setPending(state);setNotice("");
    }catch{setNotice("The backup could not be read.");}
  }
  async function precache() {
    if(!("serviceWorker" in navigator)||!navigator.serviceWorker.controller){setOffline("Offline downloads are available after the installed service worker takes control. Reload this page once when connected.");return;}
    setOffline(`Downloading ${level.toUpperCase()}…`);
    const channel=new MessageChannel();
    const timeout=setTimeout(()=>setOffline("The download timed out. Reconnect and try again."),45000);
    channel.port1.onmessage=event=>{
      clearTimeout(timeout);channel.port1.close();
      setOffline(event.data?.ok?`${level.toUpperCase()} is available offline on this device.`:"Some files couldn’t be saved. Check the connection and try again.");
    };
    navigator.serviceWorker.controller.postMessage({type:"DOWNLOAD_LEVEL",level},[channel.port2]);
  }
  return <>
    <PageHead eyebrow="Your preferences" title="Settings" description="Customize your study space, save a backup, or download a level for offline practice."/>
    <div className="layout-two">
      <section className="panel stack">
        <h2>Study preferences</h2>
        <label className="field"><span>Theme</span><select aria-label="Theme" value={settings.theme} onChange={event=>change("theme",event.target.value as Settings["theme"])}><option value="system">Follow device</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
        <label className="field"><span>Explanation language</span><select value={settings.language} onChange={event=>change("language",event.target.value as Settings["language"])}><option value="both">English and Hinglish</option><option value="en">English</option><option value="hinglish">Hinglish</option></select></label>
        <label className="inline-field"><span>Show romaji</span><input type="checkbox" checked={settings.romaji} onChange={event=>change("romaji",event.target.checked)}/></label>
        <label className="inline-field"><span>Show furigana</span><input type="checkbox" checked={settings.furigana} onChange={event=>change("furigana",event.target.checked)}/></label>
        <label className="field"><span>Text size · {settings.font}%</span><input type="range" min={90} max={125} step={5} value={settings.font} onChange={event=>change("font",Number(event.target.value))}/></label>
        <label className="field"><span>Daily goal</span><select value={settings.goal} onChange={event=>change("goal",Number(event.target.value))}>{[...new Set([5,10,15,25,50,75,100,settings.goal])].sort((a,b)=>a-b).map(n=><option value={n} key={n}>{n} XP</option>)}</select></label>
      </section>
      <div className="stack">
        <section className="panel stack">
          <h2>Back up your progress</h2><p className="subtle">{durable?"Your study history is stored in this browser. Use a backup to move it to another device.":"This browser is preventing local saving. Download a backup to keep this session."}</p>
          <div className="flex-row"><Button variant="primary" onClick={download}><Download size={16}/>Export JSON</Button><label className="btn secondary file-button"><Upload size={16}/>Import JSON<input className="sr-only" aria-label="Import progress JSON" type="file" accept=".json,application/json" onChange={load}/></label></div>
          {pending&&<div className="stack"><p className="notice">This will replace the current progress on this device with the file contents.</p><div className="flex-row"><Button variant="primary" onClick={()=>{setProgress(pending);setPending(undefined);setNotice("Progress restored.");}}>Restore from file</Button><Button onClick={()=>setPending(undefined)}>Cancel</Button></div></div>}
          {notice&&<p role="status" className="notice">{notice}</p>}
        </section>
        <section className="panel stack">
          <h2>Offline study</h2><p className="subtle">Use your browser’s install or Add to Home Screen option. Save a level while connected.</p>
          <label className="field"><span>Level to download</span><select value={level} onChange={event=>setLevel(event.target.value as Level)}>{levels.map(code=><option value={code} key={code}>{code.toUpperCase()}</option>)}</select></label>
          <div><Button onClick={precache}><Download size={16}/> Download level</Button></div>
          {offline&&<p role="status" className="notice">{offline}</p>}
        </section>
      </div>
    </div>
  </>;
}
