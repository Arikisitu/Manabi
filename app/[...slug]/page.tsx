import { Suspense } from "react";
import "@fontsource-variable/noto-sans-jp";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { lessonGroups, modes, practiceTitles, sections, type PracticeMode } from "@/lib/catalog";
import { asset, levels, levelDetails, type Level } from "@/lib/paths";
import { Curriculum, Lesson, LevelPage } from "@/components/learn";
import { KanaStudio } from "@/components/kana";
import { PracticeHub } from "@/components/practice";
import { DictionaryQuery, PracticeQuery } from "@/components/query-pages";
import { Assessment, Placement } from "@/components/assessment";
import { ProgressPage, SettingsPage } from "@/components/personal";
import { InfoPage } from "@/components/info";
import { Loading } from "@/components/study-ui";

export const dynamicParams=false;
export function generateStaticParams() {
  return [
    ...sections.map(section=>({slug:[section]})),
    ...levels.flatMap(level=>[
      {slug:["learn",level]},
      {slug:["mock",level]},
      ...lessonGroups[level].flatMap(unit=>unit.lessons.map(([lesson])=>({slug:["learn",level,lesson]}))),
    ]),
    ...modes.map(mode=>({slug:["practice",mode]})),
  ];
}
type Props = {params:Promise<{slug:string[]}>};
export async function generateMetadata({params}:Props):Promise<Metadata> {
  const {slug}=await params;
  const [section,code,lesson]=slug;
  const level=levels.find(value=>value===code);
  const title=section==="learn"?level?(lessonGroups[level].flatMap(unit=>[...unit.lessons]).find(row=>row[0]===lesson)?.[1]||`JLPT ${level.toUpperCase()} · ${levelDetails[level].name}`):"Learning path":
    section==="practice"?code?practiceTitles[code as PracticeMode]:"Practice":
    section==="mock"?`${level?level.toUpperCase()+" ":""}Mock tests`:
    ({kana:"Kana studio",placement:"Placement test",progress:"My progress",credits:"Credits and licenses"} as Record<string,string>)[section]||section[0].toUpperCase()+section.slice(1);
  return {title,alternates:{canonical:asset(slug.join("/")+"/")}};
}
export default async function Page({params}:Props) {
  const {slug}=await params;
  const [section,code,lesson]=slug;
  const level=levels.find(value=>value===code) as Level|undefined;
  const mode=modes.find(value=>value===code);
  if(section==="learn") {
    if(lesson&&level&&lessonGroups[level].some(unit=>unit.lessons.some(row=>row[0]===lesson)))return <Lesson key={lesson} level={level} slug={lesson}/>;
    if(!lesson&&level)return <LevelPage level={level}/>;
    if(!code)return <Curriculum/>;
    return notFound();
  }
  if(section==="practice")return mode?<Suspense fallback={<Loading/>}><PracticeQuery mode={mode}/></Suspense>:!code?<PracticeHub/>:notFound();
  if(section==="mock")return level||!code?<Assessment level={level}/>:notFound();
  if(code)return notFound();
  if(section==="kana")return <KanaStudio/>;
  if(section==="placement")return <Placement/>;
  if(section==="dictionary")return <Suspense fallback={<Loading/>}><DictionaryQuery/></Suspense>;
  if(section==="progress")return <ProgressPage/>;
  if(section==="settings")return <SettingsPage/>;
  if(section==="resources"||section==="credits"||section==="about"||section==="roadmap")return <InfoPage section={section}/>;
  return notFound();
}
