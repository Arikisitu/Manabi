import "@fontsource-variable/noto-sans-jp";
import { Suspense } from "react";
import { asset } from "@/lib/paths";
import { DictionaryQuery } from "@/components/dictionary-query";
import { Loading } from "@/components/study-ui";

export const metadata = { title: "Dictionary", alternates: { canonical: asset("dictionary/") } };
export default function Page() {
  return <Suspense fallback={<Loading/>}><DictionaryQuery/></Suspense>;
}
