import { InfoPage } from "@/components/info";
import { asset } from "@/lib/paths";

export const metadata = { title: "Free Japanese resources", alternates: { canonical: asset("resources/") } };
export default function Page() { return <InfoPage section="resources"/>; }
