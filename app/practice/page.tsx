import { PracticeHub } from "@/components/practice";
import { asset } from "@/lib/paths";

export const metadata = { title: "Practice", alternates: { canonical: asset("practice/") } };
export default function Page() { return <PracticeHub/>; }
