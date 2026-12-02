import { InfoPage } from "@/components/info";
import { asset } from "@/lib/paths";

export const metadata = { title: "About", alternates: { canonical: asset("about/") } };
export default function Page() { return <InfoPage section="about"/>; }
