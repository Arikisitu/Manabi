import { test } from "node:test";
import assert from "node:assert/strict";
import { Rating } from "ts-fsrs";
import { addAttempt, completeLesson, emptyProgress, localDay, matchesAnswer, readProgress, reviewCard, streak } from "../lib/progress.ts";

test("FSRS schedules cards and preserves dates across a saved review",()=>{
  const now=new Date("2025-04-12T10:00:00Z");
  const initial=reviewCard(emptyProgress(),"word-a",Rating.Good,now);
  assert.equal(initial.cards["word-a"].reps,1);
  assert.ok(Date.parse(initial.cards["word-a"].due)>now.getTime());
  const restored=readProgress(JSON.stringify(initial));
  assert.deepEqual(restored,initial);
  assert.ok(restored);
  const next=reviewCard(restored,"word-a",Rating.Good,new Date(initial.cards["word-a"].due));
  assert.equal(next.cards["word-a"].reps,2);
  assert.ok(next.cards["word-a"].scheduled_days>=initial.cards["word-a"].scheduled_days);
});
test("typing accepts kana, katakana, and romaji while checking the reading",()=>{
  assert.ok(matchesAnswer(" gakkou ",["がっこう"]));
  assert.ok(matchesAnswer("ガッコウ",["がっこう"]));
  assert.ok(matchesAnswer("ｶﾞｯｺｳ",["がっこう"]));
  assert.ok(matchesAnswer("tabemasu!",["たべます"]));
  assert.ok(matchesAnswer("konnichiha",["こんにちは"]));
  assert.ok(!matchesAnswer("gakou",["がっこう"]));
  assert.ok(!matchesAnswer("",["たべます"]));
  assert.ok(!matchesAnswer("水",["みず"]));
});
test("completion, XP, local dates, and attempt counts survive export and import",()=>{
  const day=new Date(2025,2,9,14,30);
  const initial=emptyProgress();
  const complete=completeLesson(initial,"n5-first-hello","/learn/n5/first-hello",day);
  assert.equal(complete.days[localDay(day)].xp,25);
  const again=completeLesson(complete,"n5-first-hello","/learn/n5/first-hello",day);
  assert.deepEqual(again,complete);
  const answer=addAttempt(again,"hello","Grammar","Greeting",true);
  assert.equal(answer.attempts.hello.correct,1);
  assert.equal(answer.attempts.hello.total,1);
  assert.deepEqual(readProgress(JSON.stringify(answer)),answer);
  assert.equal(Object.keys(initial.completed).length,0);
});
test("invalid backups fail safely and yesterday's streak counts",()=>{
  assert.equal(readProgress("not valid"),null);
  assert.equal(readProgress(JSON.stringify({version:2})),null);
  const progress=emptyProgress();
  progress.settings.font=999;
  assert.equal(readProgress(JSON.stringify(progress)),null);
  const start=completeLesson(emptyProgress(),"n5-a","/learn/n5/a",new Date(2025,4,9,14));
  const second=completeLesson(start,"n5-b","/learn/n5/b",new Date(2025,4,10,14));
  assert.equal(streak(second.days,new Date(2025,4,11,11)),2);
  assert.equal(streak(second.days,new Date(2025,4,12,11)),0);
});
