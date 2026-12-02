import { toKatakana, toRomaji } from "wanakana";
export const basics = [..."あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん"];
export const marks = [..."がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ"];
export const combos = Array.from("きしちにひみりぎじびぴ").flatMap(letter=>Array.from("ゃゅょ",small=>letter+small));
export const kanaGroups = { Basics:basics, "Sound marks":marks, Combinations:combos };
export type KanaSet = keyof typeof kanaGroups;
export const script = (value:string,katakana:boolean)=>katakana?toKatakana(value):value;
export const kanaReading = (value:string)=>toRomaji(value);
export const kanaAnswers = (value:string)=>[value,toRomaji(value), ...({し:["si"],ち:["ti"],つ:["tu"],ふ:["hu"],じ:["zi"],ぢ:["di"],づ:["du"],を:["o","wo"]} as Record<string,string[]>)[value]??[]];
export const kanaClues:Record<string,{en:string;hinglish:string;picture:string}> = {
  "あ":{en:"Trace the crossing lines as an antenna sending out “ah”.",hinglish:"Crossing lines ko antenna samjho jo “aa” ki aawaaz bhej raha hai.",picture:"antenna"},
  "い":{en:"Two little strokes look like two people saying “ee”.",hinglish:"Do chhote strokes ko do log samjho jo “ee” bol rahe hain.",picture:"people"},
  "う":{en:"The dot looks like a drop above a curved umbrella. Say “oo”.",hinglish:"Upar ki boond aur neeche mudi chhatri dekho. “Oo” bolo.",picture:"umbrella"},
  "え":{en:"The lower line bends like a little path. Say “eh” as you follow it.",hinglish:"Neeche ki line chhote raaste jaisi mudti hai. Trace karte hue “eh” bolo.",picture:"path"},
  "お":{en:"The curl looks like a round orbit. Start its sound with “oh”.",hinglish:"Muda hua stroke gol orbit jaisa hai. “Oh” bol kar yaad rakho.",picture:"orbit"},
};
