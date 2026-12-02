"use client";

import { useSearchParams } from "next/navigation";
import { levels, type Level } from "@/lib/paths";
import type { PracticeMode } from "@/lib/catalog";
import { Dictionary } from "./dictionary";
import { PracticePage } from "./practice";

function selectedLevel(value:string|null):Level {
  return levels.find(level=>level===value)??"n5";
}
export function DictionaryQuery() {
  const params=useSearchParams();
  const query=params.get("q")||"";
  const level=selectedLevel(params.get("level"));
  return <Dictionary key={query+":"+level} initial={query} startLevel={level}/>;
}
export function PracticeQuery({mode}:{mode:PracticeMode}) {
  const params=useSearchParams();
  const level=selectedLevel(params.get("level"));
  return <PracticePage key={mode+":"+level} mode={mode} startLevel={level}/>;
}
