import { Home } from "@/components/home";
import { asset, origin } from "@/lib/paths";

export default function Page() {
  const markup = {"@context":"https://schema.org","@type":"LearningResource",name:"Manabi",url:new URL(asset(""),origin).href,inLanguage:["en","hi-Latn","ja"],isAccessibleForFree:true,learningResourceType:"Course",educationalLevel:"Beginner to advanced",teaches:"Japanese"};
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(markup).replace(/</g,"\\u003c")}}/><Home/></>;
}
