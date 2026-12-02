import Link from "next/link";
import { BookOpen, ExternalLink, Github, HeartHandshake } from "lucide-react";
import { asset } from "@/lib/paths";
import { PageHead } from "./study-ui";

const resources = [
  {name:"Tofugu kana guides",type:"Kana",url:"https://www.tofugu.com/japanese/learn-hiragana/",description:"Work through the hiragana guide first. Open the katakana guide when you’re ready for the second script.",extra:["Katakana guide","https://www.tofugu.com/japanese/learn-katakana/"]},
  {name:"KanaDojo",type:"Kana and review",url:"https://kanadojo.com/",description:"Short browser drills for recognizing kana, kanji, and words."},
  {name:"Tae Kim’s Guide",type:"Grammar",url:"https://guidetojapanese.org/learn/grammar",description:"A free grammar reference arranged from basic sentence patterns to more advanced structures."},
  {name:"IMABI",type:"Grammar and usage",url:"https://imabi.org/",description:"Detailed lessons and usage notes for questions that need more explanation."},
  {name:"TheMoeWay",type:"Immersion",url:"https://learnjapanese.moe/guide/",description:"A study roadmap for making Japanese reading and listening a daily habit."},
  {name:"Kuri’s guide",type:"Immersion",url:"https://donkuri.github.io/learn-japanese/",description:"A practical guide to setting up reading, listening, and vocabulary review."},
  {name:"Refold",type:"Immersion",url:"https://refold.la/roadmap/",description:"An open-to-read roadmap for building comprehension through regular exposure."},
  {name:"NHK News Web Easy",type:"Reading and listening",url:"https://news.web.nhk/news/easy/",description:"Short news stories in easier Japanese, with reading support and audio where available."},
  {name:"Tadoku graded readers",type:"Reading",url:"https://tadoku.org/japanese/en/free-books-en/",description:"Free graded readers. Choose a level that lets you follow the story without stopping at every word."},
  {name:"Wotaku learning directory",type:"Resource directory",url:"https://wotaku.wiki/japan/language",description:"The resource directory that informed this list. Browse its learning sections by topic."},
];
const repo=process.env.NEXT_PUBLIC_SOURCE_URL||"";
const liveSite="https://arikisitu.github.io/Manabi/";

export function InfoPage({section}:{section:"resources"|"credits"|"about"|"roadmap"}) {
  if(section==="resources") return <><PageHead eyebrow="Study outside Manabi" title="Free Japanese resources" description="Use these official links for kana, grammar, reading, and immersion."/>
    <div className="three-grid">{resources.map(resource=><article className="panel resource-card" key={resource.name}><span className="eyebrow">{resource.type}</span><h2>{resource.name}</h2><p>{resource.description}</p><a className="link-text flex-row" href={resource.url} target="_blank" rel="noreferrer">Open resource <ExternalLink size={15}/></a>{resource.extra&&<a href={resource.extra[1]} className="link-text" target="_blank" rel="noreferrer">{resource.extra[0]}</a>}</article>)}</div>
  </>;
  if(section==="credits") return <><PageHead eyebrow="Open data" title="Credits and licenses" description="Manabi combines original English and Hinglish material with openly licensed Japanese datasets."/>
    <div className="stack narrow">
      <section className="panel"><h2>Japanese dictionary data</h2><p>JMdict Japanese and English data and KANJIDIC2 are the property of James William Breen and the Electronic Dictionary Research and Development Group. They are used in conformance with the EDRDG license, CC BY-SA 4.0. Manabi uses the OpenJLPT distribution and omits separately licensed SKIP codes.</p><p><a className="link-text" href="https://www.edrdg.org/edrdg/licence.html">EDRDG license and source details</a> · <a className="link-text" href="https://github.com/evanclan/OpenJLPT/blob/main/NOTICE.md">OpenJLPT attribution</a></p></section>
      <section className="panel"><h2>Level assignments</h2><p>Vocabulary and kanji level estimates come from Jonathan Waller’s JLPT Resources (CC BY), through OpenJLPT (CC BY-SA 4.0). Manabi adds supplemental study entries. These levels provide an approximate study guide.</p><p><a className="link-text" href="https://www.tanos.co.uk/jlpt/">Jonathan Waller’s JLPT Resources</a></p></section>
      <section className="panel"><h2>Stroke order and examples</h2><p>Stroke paths adapted from KanjiVG by Ulrich Apel under CC BY-SA 3.0. Imported example sentences come from Tatoeba contributors under CC BY 2.0 FR through OpenJLPT. Examples link to their contributor and sentence records.</p><p><a className="link-text" href="https://kanjivg.tagaini.net/">KanjiVG</a> · <a className="link-text" href="https://tatoeba.org/en/downloads">Tatoeba downloads and license</a></p></section>
      <section className="panel"><h2>Manabi material</h2><p>Original lesson text, Hinglish drafts, quizzes, and illustrations are shared under CC BY-SA 4.0. The application code is MIT licensed. Dictionary glosses and lesson drafts are open for native-speaker review.</p><p><a className="link-text" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · <a className="link-text" href="https://opensource.org/license/mit">MIT</a>{repo&&<> · <a className="link-text" href={repo}>Source files on GitHub</a></>}</p></section>
    </div></>;
  if(section==="roadmap") return <><PageHead eyebrow="Curriculum coverage" title="Roadmap" description="See what you can study today and where the course will expand."/><div className="stack narrow"><section className="panel"><h2>N5 foundations</h2><p>Six units with original bilingual lessons, core vocabulary and kanji, plus reading and listening practice.</p><p><Link className="link-text" href="/learn/n5">View the N5 course</Link></p></section><section className="panel"><h2>N4–N1 starter units</h2><p>Each level has a starter unit and a short mock practice set. The full courses and larger question banks are planned.</p></section><section className="panel"><h2>Content review</h2><p>English and Hinglish drafts are open for correction. Additional examples and native-speaker review are priorities.</p></section></div></>;
  return <>
    <PageHead eyebrow="Manabi 学び" title="About Manabi" description="A free Japanese study space for learners who want clear explanations in English and Hinglish."/>
    <div className="layout-two">
      <section className="panel stack">
        <h2 className="flex-row"><HeartHandshake size={23}/>Learn at your own pace</h2>
        <p>Start with hiragana and katakana, build a foundation through the N5 course, and explore starter units for N4 through N1. Trace characters, review vocabulary with spaced repetition, and check your understanding with short quizzes.</p>
        <p>Study without an account, ads, or a subscription. Progress stays in this browser. You can download a level for offline study and export a backup whenever you like.</p>
        <div>
          <h3>Official website</h3>
          <a className="link-text flex-row" href={liveSite}>arikisitu.github.io/Manabi <ExternalLink size={16} aria-hidden="true"/></a>
        </div>
        <div className="flex-row">
          <Link className="btn primary" href="/learn"><BookOpen size={17}/>Start learning</Link>
          {repo&&<a className="btn secondary" href={repo}><Github size={17}/>Contribute on GitHub</a>}
        </div>
      </section>
      <section className="panel empty">
        <img src={asset("images/mascot.svg")} alt=""/>
        <h2>Find your starting level</h2>
        <p>Take a short placement test to get a suggested study path.</p>
        <Link className="link-text" href="/placement">Take the placement test</Link>
      </section>
    </div>
  </>;
}
