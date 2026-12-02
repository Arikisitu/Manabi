import "@fontsource-variable/noto-sans-jp";
import { Placement } from "@/components/assessment";
import { asset } from "@/lib/paths";

export const metadata = { title: "Placement test", alternates: { canonical: asset("placement/") } };
export default function Page() { return <Placement/>; }
