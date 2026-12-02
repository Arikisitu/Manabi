import "@fontsource-variable/noto-sans-jp";
import { notFound } from "next/navigation";
import { asset, levels } from "@/lib/paths";
import { Assessment } from "@/components/assessment";

type Props = { params: Promise<{ level: string }> };
export function generateStaticParams() { return levels.map(level => ({level})); }
export async function generateMetadata({params}:Props) {
  const {level}=await params;
  return {title:`${level.toUpperCase()} mock test`,alternates:{canonical:asset(`mock/${level}/`)}};
}
export default async function Page({params}:Props) {
  const {level:code}=await params;
  const level=levels.find(value=>value===code);
  if(!level)return notFound();
  return <Assessment level={level}/>;
}
