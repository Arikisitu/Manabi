"use client";

import { createContext, useContext, useEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { asset } from "@/lib/paths";
import { emptyProgress, storageKey, type Progress } from "@/lib/progress-state";

type Context = { progress:Progress; setProgress:Dispatch<SetStateAction<Progress>>; ready:boolean; durable:boolean };
const ProgressContext = createContext<Context | null>(null);

export function AppProvider({children}:{children:ReactNode}) {
  const [progress,setProgress] = useState(emptyProgress);
  const [ready,setReady] = useState(false);
  const [durable,setDurable] = useState(true);
  useEffect(()=>{
    let active = true;
    const restore = async (text: string) => {
      const {readProgress} = await import("@/lib/progress");
      return readProgress(text);
    };
    try {
      const stored = localStorage.getItem(storageKey);
      if(stored) {
        restore(stored).then(value=>{if(active&&value)setProgress(value);}).catch(()=>{if(active)setDurable(false);}).finally(()=>{if(active)setReady(true);});
      } else setReady(true);
    } catch { setDurable(false); setReady(true); }
    const handle = (event:StorageEvent)=>{
      if (event.key !== storageKey || !event.newValue) return;
      restore(event.newValue).then(fresh=>{
        if(active && fresh) setProgress(old=>JSON.stringify(old)===JSON.stringify(fresh)?old:fresh);
      }).catch(()=>{});
    };
    window.addEventListener("storage",handle);
    const register = () => {
      if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
        navigator.serviceWorker.register(asset("sw.js"), {scope:asset("")}).catch(()=>{});
      }
    };
    const timer=window.setTimeout(register,1700);
    return ()=>{active=false;window.clearTimeout(timer);window.removeEventListener("storage",handle);};
  },[]);
  useEffect(()=>{
    if(!ready) return;
    try {
      const json = JSON.stringify(progress);
      if(localStorage.getItem(storageKey)!==json) localStorage.setItem(storageKey,json);
      setDurable(true);
    } catch { setDurable(false); }
    document.documentElement.dataset.theme = progress.settings.theme;
    document.documentElement.style.setProperty("--scale",String(progress.settings.font/100));
  },[ready,progress]);
  return <ProgressContext.Provider value={{progress,setProgress,ready,durable}}>{children}</ProgressContext.Provider>;
}
export function useProgress() {
  const state = useContext(ProgressContext);
  if(!state) throw new Error("Manabi progress provider is missing");
  return state;
}
export type Bilingual = { en:string; hinglish:string };
export function Copy({value,className}:{value:Bilingual;className?:string}) {
  const {progress:{settings:{language}}} = useProgress();
  return <span className={className}>
    {language !== "hinglish" && <span lang="en">{value.en}</span>}
    {language !== "en" && <span lang="hi-Latn" className={language === "both" ? "copy-hi" : undefined}>{value.hinglish}</span>}
  </span>;
}
