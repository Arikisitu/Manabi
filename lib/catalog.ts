import type { Level } from "./paths";
export const lessonGroups = {
  n5: [
    {title:"First steps",hi:"Pehle kadam",id:"first-steps",lessons:[
      ["first-hello","First hello","Pehli mulaqat","identity,question"],
      ["introduce-yourself","Introduce yourself","Apna introduction do","also,possessive"],
      ["whats-this","What’s this?","Ye kya hai?","pointing,which"],
      ["where-is-it","Where is it?","Ye kahan hai?","here,exists"],
      ["my-first-conversation","Your first conversation","Apni pehli baatcheet",""]]},
    {title:"Daily routines",hi:"Roz ka routine",id:"daily-routines",lessons:[
      ["daily-verbs","Everyday actions","Roz ke kaam","object,polite-verbs"],
      ["time","Telling time","Samay batana","time,from-to"],
      ["moving-around","Going places","Jagah tak jaana","direction,where-action"],
      ["daily-habits","Habits and frequency","Aadatein aur frequency","frequency"],
      ["a-morning-in-tokyo","A morning in Tokyo","Tokyo ki ek subah",""]]},
    {title:"Food and shopping",hi:"Khana aur khareedari",id:"food-shopping",lessons:[
      ["describe-things","Describe things","Cheezon ko describe karo","i-adjectives,na-adjectives"],
      ["ordering-food","Ordering food","Khana order karna","please,counter"],
      ["what-you-like","What you like","Tumhe kya pasand hai","likes"],
      ["past-verbs","What you did","Kya kiya","past,negative"],
      ["lunch-order","A lunch order","Lunch ka order",""]]},
    {title:"People and places",hi:"Log aur jagah",id:"people-places",lessons:[
      ["family","Talk about family","Parivaar ke baare mein","with,position"],
      ["describing-yesterday","Describe yesterday","Beete kal ko describe karo","adj-past,adj-neg"],
      ["compare","Compare two things","Do cheezon ko compare karo","comparison,best"],
      ["invite","Make an invitation","Kisi ko invite karo","invite,lets"],
      ["station-meeting","Meeting at the station","Station par mulaqat",""]]},
    {title:"Make requests",hi:"Request karna",id:"requests",lessons:[
      ["te-form","Build the て-form","て-form banana","te-form,te-request"],
      ["right-now","What’s happening now?","Abhi kya ho raha hai?","ongoing,sequence"],
      ["permission","Ask for permission","Ijaazat lena","permission,prohibition"],
      ["want-to","What do you want to do?","Tum kya karna chahte ho?","want,desire"],
      ["library-rules","Library rules","Library ke rules",""]]},
    {title:"Put it together",hi:"Sab saath mein",id:"put-together",lessons:[
      ["reasons","Give a reason","Wajah batao","reason,but"],
      ["before-and-after","Before and after","Pehle aur baad mein","before,after"],
      ["make-lists","Make a list","List banana","and,examples"],
      ["know-and-can","What you can do","Tum kya kar sakte ho","can"],
      ["weekend-plans","Weekend plans","Weekend ke plans",""]]},
  ],
  n4:[{title:"Experiences and plans",hi:"Tajurbe aur plans",id:"n4-starter",lessons:[["experience","Have you ever…?","Kya tumne kabhi…?","experience,plan"],["habits","Getting used to a habit","Aadat ban rahi hai","become"]]}],
  n3:[{title:"Connecting ideas",hi:"Ideas jodna",id:"n3-starter",lessons:[["decisions","Decisions and outcomes","Faisle aur nateeje","decision,despite"],["perspectives","Different points of view","Alag nazariye","perspective"]]}],
  n2:[{title:"Claims and evidence",hi:"Daave aur saboot",id:"n2-starter",lessons:[["reasoning","Explain your reasoning","Apni reasoning samjhao","not-necessarily,only-because"],["social-changes","Describe social changes","Samaj mein badlaav","along-with"]]}],
  n1:[{title:"Nuance and formal writing",hi:"Nuance aur formal writing",id:"n1-starter",lessons:[["formal-contrast","Formal contrast","Formal contrast kaise dikhayein","whereas,based-on"],["emphasis","Strong evaluations","Zor dekar apni rai do","nothing-but"]]}],
} as const;
export const counts = Object.fromEntries(Object.entries(lessonGroups).map(([level,units])=>[level,units.reduce((n,u)=>n+u.lessons.length,0)])) as Record<Level,number>;
export const sections = ["learn","kana","practice","placement","mock","dictionary","progress","settings","resources","credits","about","roadmap"] as const;
export const modes = ["flashcards","multiple-choice","typing","sentence-builder","fill-blank","kanji","listening","matching","timed","conjugation"] as const;
export type PracticeMode = typeof modes[number];
export const practiceTitles:Record<PracticeMode,string> = {"flashcards":"Flashcards","multiple-choice":"Multiple choice","typing":"Typing drill","sentence-builder":"Sentence builder","fill-blank":"Fill in the blank","kanji":"Kanji readings","listening":"Listening quiz","matching":"Matching","timed":"Timed challenge","conjugation":"Verb conjugation"};
