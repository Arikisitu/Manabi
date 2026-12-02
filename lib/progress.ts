import { createEmptyCard, fsrs, type Grade, type Card } from "ts-fsrs";
import { toHiragana } from "wanakana";
import { z } from "zod";

const settingsSchema = z.object({
  language: z.enum(["en","hinglish","both"]).default("both"),
  theme: z.enum(["system","light","dark"]).default("system"),
  romaji: z.boolean().default(true),
  furigana: z.boolean().default(true),
  font: z.number().int().min(90).max(125).default(100),
  goal: z.number().int().min(1).max(100).default(10),
});
const calendarDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const recordSchema = z.object({
  due: z.iso.datetime(),
  stability: z.number().min(0),
  difficulty: z.number().min(0).max(10),
  elapsed_days: z.number().nonnegative(),
  scheduled_days: z.number().nonnegative(),
  learning_steps: z.number().int().nonnegative(),
  reps: z.number().int().nonnegative(),
  lapses: z.number().int().nonnegative(),
  state: z.union([z.literal(0),z.literal(1),z.literal(2),z.literal(3)]),
  last_review: z.iso.datetime().optional(),
});
export const progressSchema = z.object({
  version: z.literal(1),
  settings: settingsSchema,
  completed: z.record(z.string(),calendarDay),
  days: z.record(calendarDay,z.object({ xp:z.number().int().nonnegative(), count:z.number().int().nonnegative() })),
  attempts: z.record(z.string(),z.object({ correct:z.number().int().nonnegative(), total:z.number().int().nonnegative(), topic:z.string(), label:z.string() }).refine(value=>value.correct<=value.total)),
  cards: z.record(z.string(),recordSchema),
  placement: z.enum(["n5","n4","n3","n2","n1"]).optional(),
  lastLesson: z.string().refine(path=>/^\/learn\/n[1-5]\/[a-z0-9-]+$/.test(path)).optional(),
});
export type Progress = z.infer<typeof progressSchema>;
export type Settings = Progress["settings"];
export { storageKey, emptyProgress, localDay, streak, completeLesson, addAttempt } from "./progress-state.ts";
import { addActivity } from "./progress-state.ts";
export function readProgress(text: string | null): Progress | null {
  try {
    const result = progressSchema.safeParse(JSON.parse(text ?? "null"));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
export function reviewCard(p: Progress, id: string, rating: Grade, now = new Date()): Progress {
  const saved = Object.hasOwn(p.cards,id) ? p.cards[id] : undefined;
  const card: Card = saved ? {...saved,due:new Date(saved.due),last_review:saved.last_review ? new Date(saved.last_review):undefined} : createEmptyCard(now);
  const updated = fsrs().next(card, now, rating).card;
  return {...addActivity(p,3,now),cards:{...p.cards,[id]:{...updated,due:updated.due.toISOString(),last_review:updated.last_review?.toISOString()}}};
}

function normalize(value: string): string {
  return value.normalize("NFKC").toLowerCase().replace(/[\s・。！？!?,．.]/gu,"").trim();
}

export function matchesAnswer(input: string, answers: readonly string[], kana = true): boolean {
  const actual = normalize(input);
  return actual.length > 0 && answers.some(answer=>{
    const expected = normalize(answer);
    return expected === actual || (kana && toHiragana(expected) === toHiragana(actual));
  });
}
