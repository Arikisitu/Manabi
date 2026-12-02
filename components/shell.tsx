"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, BookOpen, BookOpenText, ChevronDown, CircleHelp, Compass, Dumbbell, Flame, GraduationCap, House, Languages, Menu, Moon, Search, Settings2, Sun, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useProgress } from "./state";
import { localDay } from "@/lib/progress-state";
import { asset } from "@/lib/paths";

const navigation = [
  { label:"Study", items:[{href:"/",label:"Overview",Icon:House},{href:"/learn",label:"Learning path",Icon:BookOpen},{href:"/kana",label:"Kana studio",Icon:Languages},{href:"/practice",label:"Practice",Icon:Dumbbell},{href:"/mock",label:"Mock tests",Icon:GraduationCap}] },
  { label:"Your toolkit", items:[{href:"/dictionary",label:"Dictionary",Icon:BookOpenText},{href:"/progress",label:"My progress",Icon:BarChart3},{href:"/resources",label:"Resources",Icon:Compass}] },
];
const mobile = [navigation[0].items[0],navigation[0].items[1],navigation[0].items[2],navigation[0].items[3],navigation[1].items[1]];

export function Brand() {
  return <Link prefetch={false} className="brand" href="/" aria-label="Manabi overview">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={asset("images/mark.svg")} width="42" height="42" alt="" />
    <span>manabi<span className="brand-jp" lang="ja">学び</span><small>Japanese learning</small></span>
  </Link>;
}

export function Shell({children}:{children:ReactNode}) {
  const current = usePathname();
  const router = useRouter();
  const {progress,setProgress} = useProgress();
  const [menu,setMenu] = useState(false);
  const [query,setQuery] = useState("");
  const day = progress.days[localDay()]?.xp ?? 0;
  const goal = progress.settings.goal;
  const active = (href:string) => current===href || (href!=="/" && current.startsWith(href+"/"));
  function cycleTheme() {
    setProgress(p=>{
      const dark = p.settings.theme==="dark" || (p.settings.theme==="system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      return {...p,settings:{...p.settings,theme:dark?"light":"dark"}};
    });
  }
  useEffect(()=>{
    const handle = (event:KeyboardEvent)=>{
      if ((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k") {
        event.preventDefault();
        document.getElementById("global-search")?.focus();
      }
      if (event.key==="Escape") setMenu(false);
    };
    window.addEventListener("keydown",handle);
    return ()=>window.removeEventListener("keydown",handle);
  },[]);
  return <div className="shell">
    {menu && <button className="drawer-overlay" type="button" aria-label="Close navigation" onClick={()=>setMenu(false)}/>}
    <aside className={`sidebar ${menu?"is-open":""}`}>
      <Brand/>
      <nav aria-label="Main navigation">
      {navigation.map(group=><section className="nav-group" key={group.label}>
        <div className="nav-label">{group.label}</div>
        {group.items.map(({href,label,Icon})=><Link prefetch={false} href={href} className={`nav-item ${active(href)?"active":""}`} key={href} aria-current={active(href)?"page":undefined} onClick={()=>setMenu(false)}><Icon size={19}/>{label}</Link>)}
      </section>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="goal-box">
          <div className="goal-label"><Flame size={17}/> Daily goal</div>
          <div className="goal-line"><span>{day} / {goal} XP</span><strong>{Math.min(100,Math.round(day/goal*100))}%</strong></div>
          <progress className="progress-track" value={Math.min(goal,day)} max={goal} aria-label="Daily goal"/>
        </div>
        <Link prefetch={false} className={`nav-item ${active("/settings")?"active":""}`} href="/settings" onClick={()=>setMenu(false)}><Settings2 size={18}/>Settings</Link>
      </div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <button className="icon-button drawer-toggle" type="button" aria-label={menu?"Close navigation":"Open navigation"} aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X size={22}/>:<Menu size={22}/>}</button>
        <div className="crumb">{navigation.flatMap(group=>group.items).find(item=>active(item.href))?.label ?? (active("/placement")?"Placement test":active("/settings")?"Settings":"Manabi")}</div>
        <div className="top-actions">
          <form className="global-search" role="search" onSubmit={event=>{event.preventDefault();router.push(`/dictionary${query.trim()?"/?q="+encodeURIComponent(query.trim()):""}`);}}>
            <button type="submit" tabIndex={-1} aria-label="Search dictionary"><Search size={17}/></button><input id="global-search" aria-label="Search Japanese dictionary" placeholder="Search words, kanji…" autoComplete="off" value={query} onChange={event=>setQuery(event.target.value)}/><kbd>Ctrl K</kbd>
          </form>
          <div className="language-select"><Languages size={16}/><select aria-label="Explanation language" value={progress.settings.language} onChange={event=>{const language=event.target.value as typeof progress.settings.language;setProgress(p=>({...p,settings:{...p.settings,language}}));}}><option value="both">EN + HI</option><option value="en">English</option><option value="hinglish">Hinglish</option></select><ChevronDown size={14}/></div>
          <button className="icon-button theme-button" aria-label="Toggle light or dark theme" type="button" onClick={cycleTheme}><Sun className="theme-sun" size={19}/><Moon className="theme-moon" size={18}/></button>
          <Link prefetch={false} className="icon-button help-button" aria-label="About Manabi" href="/about"><CircleHelp size={19}/></Link>
        </div>
      </header>
      <main id="main" className="main-content">{children}</main>
      <footer className="footer"><span>Manabi 学び · Free Japanese learning</span><div><Link prefetch={false} href="/about">About</Link><Link prefetch={false} href="/credits">Credits</Link><Link prefetch={false} href="/roadmap">Roadmap</Link></div></footer>
    </div>
    <nav className="bottom-nav" aria-label="Mobile navigation">{mobile.map(({href,label,Icon})=><Link prefetch={false} href={href} key={href} aria-current={active(href)?"page":undefined} className={active(href)?"active":undefined}><Icon size={23}/><span>{label==="Learning path"?"Learn":label==="Kana studio"?"Kana":label==="My progress"?"Progress":label}</span></Link>)}</nav>
  </div>;
}
