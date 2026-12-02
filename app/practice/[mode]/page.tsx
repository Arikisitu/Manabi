import "@fontsource-variable/noto-sans-jp";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { asset } from "@/lib/paths";
import { modes, practiceTitles, type PracticeMode } from "@/lib/catalog";
import { PracticeQuery } from "@/components/practice-query";
import { Loading } from "@/components/study-ui";

type Props = { params: Promise<{ mode: string }> };
export function generateStaticParams() { return modes.map(mode => ({mode})); }
export async function generateMetadata({params}:Props) {
  const {mode}=await params;
  return {title:practiceTitles[mode as PracticeMode]||"Practice",alternates:{canonical:asset(`practice/${mode}/`)}};
}
export default async function Page({params}:Props) {
  const {mode:code}=await params;
  const mode=modes.find(value=>value===code);
  if(!mode)return notFound();
  return <Suspense fallback={<Loading/>}><PracticeQuery mode={mode}/></Suspense>;
}
