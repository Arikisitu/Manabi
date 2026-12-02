"use client";
import { useSearchParams } from "next/navigation";
import { levels } from "@/lib/paths";
import type { PracticeMode } from "@/lib/catalog";
import { PracticePage } from "./practice";

export function PracticeQuery({mode}:{mode:PracticeMode}) {
  const params=useSearchParams();
  const level=levels.find(item=>item===params.get("level"))??"n5";
  return <PracticePage key={mode+":"+level} mode={mode} startLevel={level}/>;
}
