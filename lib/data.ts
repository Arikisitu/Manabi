import type { z } from "zod";
import type { packSchema } from "./content-schema.mjs";
import { asset, type Level } from "./paths";

export type LevelPack = z.infer<typeof packSchema>;
export type Word = LevelPack["vocab"][number];
export type Kanji = LevelPack["kanji"][number];
export type Grammar = LevelPack["grammar"][number];
export type Example = Grammar["examples"][number];
const cached = new Map<Level,Promise<LevelPack>>();
export function getPack(level:Level):Promise<LevelPack> {
  const existing=cached.get(level);
  if(existing) return existing;
  const promise=fetch(asset(`data/${level}.json`)).then(response=>{
    if (!response.ok) throw new Error("This level pack could not be loaded.");
    return response.json() as Promise<LevelPack>;
  }).catch(error=>{cached.delete(level);throw error;});
  cached.set(level,promise);
  return promise;
}
