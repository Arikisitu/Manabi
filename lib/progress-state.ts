export type Progress = import("./progress").Progress;
export type Settings = Progress["settings"];
export const storageKey = "manabi-v1";
export const emptyProgress = (): Progress => ({version:1,settings:{language:"both",theme:"system",romaji:true,furigana:true,font:100,goal:10},completed:{},days:{},attempts:{},cards:{}});

export function localDay(date = new Date()): string {
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
}
export function streak(days: Progress["days"], now = new Date()): number {
  const day = new Date(now);
  day.setHours(12, 0, 0, 0);
  if (!days[localDay(day)]?.count) day.setDate(day.getDate()-1);
  let count = 0;
  while (days[localDay(day)]?.count) {
    count++;
    day.setDate(day.getDate()-1);
  }
  return count;
}
export function addActivity(p: Progress, xp: number, now = new Date()): Progress {
  const key = localDay(now);
  const day = p.days[key] ?? {xp:0,count:0};
  return {...p,days:{...p.days,[key]:{xp:day.xp+xp,count:day.count+1}}};
}
export function completeLesson(p: Progress, id: string, path: string, now = new Date()): Progress {
  if (p.completed[id]) return {...p,lastLesson:path};
  return {...addActivity(p,25,now),completed:{...p.completed,[id]:localDay(now)},lastLesson:path};
}
export function addAttempt(p: Progress, id: string, topic: string, label: string, correct: boolean): Progress {
  const row = Object.hasOwn(p.attempts,id) ? p.attempts[id] : { correct:0,total:0,topic,label };
  return {...addActivity(p,correct ? 5 : 1), attempts:{...p.attempts,[id]:{...row,correct:row.correct+Number(correct),total:row.total+1}}};
}
