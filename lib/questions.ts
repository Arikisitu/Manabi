import type { LevelPack, Word } from "./data";
import type { Bilingual } from "@/components/state";
import { units } from "@/content/units";
import { lessonGroups } from "./catalog";
import type { Level } from "./paths";

export type Option = string | Bilingual;
export type Question = {
  id:string; topic:string; label:string; prompt:Bilingual; japanese?:string; audio?:string; passage?:string;
  options:Option[]; answer:number; explanation?:Bilingual;
};
export const bilingual = (en:string,hinglish:string):Bilingual=>({en,hinglish});
export const shuffle = <T,>(values:readonly T[])=>values.map(value=>({value,n:Math.random()})).sort((a,b)=>a.n-b.n).map(entry=>entry.value);
export function mix<T>(values:readonly T[],answer:T) {
  const shuffled=shuffle(values);
  return {options:shuffled,answer:shuffled.indexOf(answer)};
}
export function choiceFromWord(word:Word,pool:Word[],listening=false):Question {
  const wrong=shuffle(pool.filter(entry=>entry.meaning.en!==word.meaning.en&&entry.meaning.hinglish!==word.meaning.hinglish)).filter((entry,i,rows)=>rows.findIndex(item=>item.meaning.en===entry.meaning.en)===i).slice(0,3);
  return {id:`${listening?"audio-":""}${word.id}`,topic:listening?"Listening":"Vocabulary",label:word.ja,prompt:listening?bilingual("Listen and choose the meaning.","Suno aur sahi matlab chuno."):bilingual("Choose the meaning.","Sahi matlab chuno."),audio:listening?word.kana:undefined,japanese:listening?undefined:word.ja,...mix([word.meaning,...wrong.map(entry=>entry.meaning)],word.meaning)};
}

export function makeQuestions(pack:LevelPack,filter:"mixed"|"grammar"|"kanji"|"listening"|"vocabulary" = "mixed"):Question[] {
  const {level}=pack;
  const vocab=shuffle(pack.vocab).slice(0,12).map(word=>choiceFromWord(word,pack.vocab));
  const grammar=pack.grammar.map<Question>(item=>({
    id:`mock-${level}-${item.id}`,topic:"Grammar",label:item.pattern,prompt:bilingual("Complete the sentence.","Sentence poora karo."),japanese:item.check.prompt,...mix(item.check.options,item.check.answer),explanation:item.meaning,
  }));
  const kanji=pack.kanji.filter(entry=>entry.onyomi.length||entry.kunyomi.length).map<Question>(item=>{
    const target=(item.onyomi[0]||item.kunyomi[0]).replace(/^[.-]/,"");
    const alternatives=shuffle([...new Set(pack.kanji.flatMap(entry=>entry.onyomi.slice(0,1)).filter(value=>value!==target&&!item.onyomi.includes(value)&&!item.kunyomi.includes(value)))]).slice(0,3);
    return {id:`reading-${item.id}`,topic:"Kanji",label:item.ja,prompt:item.onyomi.length?bilingual("Choose an on’yomi reading.","Ek on’yomi reading chuno."):bilingual("Choose a kun’yomi reading.","Ek kun’yomi reading chuno."),japanese:item.ja,...mix([target,...alternatives],target),explanation:item.meaning};
  }).filter(item=>item.options.length>=2);
  const passages=lessonGroups[level].flatMap(unit=>{
    const material=units[unit.id];
    return [false,true].map((listen):Question=>{
      const item=listen?material.listening:material.reading;
      return {id:`${unit.id}-${listen?"audio":"text"}`,topic:listen?"Listening":"Reading",label:unit.title,prompt:item.question,audio:listen?item.text:undefined,passage:listen?undefined:item.text,...mix(item.options,item.options[item.answer]),explanation:item.translation};
    });
  });
  if(filter==="grammar")return shuffle(grammar).slice(0,12);
  if(filter==="kanji")return shuffle(kanji).slice(0,12);
  if(filter==="listening")return [...passages.filter(item=>item.audio),...shuffle(pack.vocab).slice(0,6).map(word=>choiceFromWord(word,pack.vocab,true))];
  if(filter==="vocabulary")return vocab.slice(0,12);
  return [...vocab.slice(0,5),...shuffle(kanji).slice(0,3),...shuffle(grammar).slice(0,6),...passages];
}

export type VerbForm = "Polite (ます)"|"て-form"|"Negative (ない)"|"Past (た)"|"Potential"|"Passive"|"Causative"|"Volitional"|"Conditional (ば)";
export const verbForms:VerbForm[]=["Polite (ます)","て-form","Negative (ない)","Past (た)","Potential","Passive","Causative","Volitional","Conditional (ば)"];
export const verbs = [
  {word:"食べる",kana:"たべる",type:"Ichidan",meaning:bilingual("to eat","khaana"),forms:["食べます","食べて","食べない","食べた","食べられる","食べられる","食べさせる","食べよう","食べれば"]},
  {word:"見る",kana:"みる",type:"Ichidan",meaning:bilingual("to see","dekhna"),forms:["見ます","見て","見ない","見た","見られる","見られる","見させる","見よう","見れば"]},
  {word:"書く",kana:"かく",type:"Godan",meaning:bilingual("to write","likhna"),forms:["書きます","書いて","書かない","書いた","書ける","書かれる","書かせる","書こう","書けば"]},
  {word:"読む",kana:"よむ",type:"Godan",meaning:bilingual("to read","padhna"),forms:["読みます","読んで","読まない","読んだ","読める","読まれる","読ませる","読もう","読めば"]},
  {word:"話す",kana:"はなす",type:"Godan",meaning:bilingual("to speak","bolna"),forms:["話します","話して","話さない","話した","話せる","話される","話させる","話そう","話せば"]},
  {word:"行く",kana:"いく",type:"Godan",meaning:bilingual("to go","jaana"),forms:["行きます","行って","行かない","行った","行ける","行かれる","行かせる","行こう","行けば"]},
  {word:"待つ",kana:"まつ",type:"Godan",meaning:bilingual("to wait","intezaar karna"),forms:["待ちます","待って","待たない","待った","待てる","待たれる","待たせる","待とう","待てば"]},
  {word:"する",kana:"する",type:"Irregular",meaning:bilingual("to do","karna"),forms:["します","して","しない","した","できる","される","させる","しよう","すれば"]},
  {word:"来る",kana:"くる",type:"Irregular",meaning:bilingual("to come","aana"),forms:["来ます","来て","来ない","来た","来られる","来られる","来させる","来よう","来れば"]},
];
export const sentences = [
  {chunks:["私","は","りんご","を","食べます"],meaning:bilingual("I eat apples.","Main seb khata hoon.")},
  {chunks:["七時","に","家","を","出ます"],meaning:bilingual("I leave home at seven.","Main saat baje ghar se nikalta hoon.")},
  {chunks:["学校","で","日本語","を","勉強します"],meaning:bilingual("I study Japanese at school.","Main school mein Japanese padhta hoon.")},
  {chunks:["机","の","上","に","本","があります"],meaning:bilingual("There’s a book on the desk.","Mez ke upar kitaab hai.")},
  {chunks:["友達","と","駅","で","会います"],meaning:bilingual("I’ll meet a friend at the station.","Main station par dost se milunga.")},
];
