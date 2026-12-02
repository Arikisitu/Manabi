import "@fontsource-variable/noto-sans-jp";
import { notFound } from "next/navigation";
import { lessonGroups } from "@/lib/catalog";
import { asset, levels } from "@/lib/paths";
import { Lesson } from "@/components/learn";

type Props = { params: Promise<{ level: string; lesson: string }> };
function findLesson(code:string,slug:string) {
  const level=levels.find(value=>value===code);
  if(!level)return undefined;
  const item=lessonGroups[level].flatMap(group=>[...group.lessons]).find(lesson=>lesson[0]===slug);
  return item?{level,item}:undefined;
}
export function generateStaticParams() {
  return levels.flatMap(level=>lessonGroups[level].flatMap(group=>group.lessons.map(([lesson])=>({level,lesson}))));
}
export async function generateMetadata({params}:Props) {
  const {level,lesson}=await params;
  const row=findLesson(level,lesson);
  return row?{title:row.item[1],alternates:{canonical:asset(`learn/${level}/${lesson}/`)}}:{};
}
export default async function Page({params}:Props) {
  const {level,lesson}=await params;
  const row=findLesson(level,lesson);
  if(!row)return notFound();
  return <Lesson key={lesson} level={row.level} slug={lesson}/>;
}
