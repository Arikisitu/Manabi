"use client";
import { useSearchParams } from "next/navigation";
import { levels } from "@/lib/paths";
import { Dictionary } from "./dictionary";

export function DictionaryQuery() {
  const params=useSearchParams();
  const query=params.get("q")||"";
  const level=levels.find(item=>item===params.get("level"))??"n5";
  return <Dictionary key={query+":"+level} initial={query} startLevel={level}/>;
}
