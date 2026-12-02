import { Assessment } from "@/components/assessment";
import { asset } from "@/lib/paths";

export const metadata = { title: "Mock tests", alternates: { canonical: asset("mock/") } };
export default function Page() { return <Assessment/>; }
