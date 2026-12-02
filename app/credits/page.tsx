import { InfoPage } from "@/components/info";
import { asset } from "@/lib/paths";

export const metadata = { title: "Credits and licenses", alternates: { canonical: asset("credits/") } };
export default function Page() { return <InfoPage section="credits"/>; }
