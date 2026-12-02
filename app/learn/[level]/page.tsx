import { notFound } from "next/navigation";
import { asset, levels, levelDetails } from "@/lib/paths";
import { LevelPage } from "@/components/learn";

type Props = { params: Promise<{ level: string }> };
export function generateStaticParams() { return levels.map(level => ({level})); }
export async function generateMetadata({params}:Props) {
  const {level:code}=await params;
  const level=levels.find(value=>value===code);
  if(!level)return {};
  return {title:`JLPT ${level.toUpperCase()} · ${levelDetails[level].name}`,alternates:{canonical:asset(`learn/${level}/`)}};
}
export default async function Page({params}:Props) {
  const {level:code}=await params;
  const level=levels.find(value=>value===code);
  if(!level)return notFound();
  return <LevelPage level={level}/>;
}
