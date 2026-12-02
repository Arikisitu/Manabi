import { InfoPage } from "@/components/info";
import { asset } from "@/lib/paths";

export const metadata = { title: "Roadmap", alternates: { canonical: asset("roadmap/") } };
export default function Page() { return <InfoPage section="roadmap"/>; }
