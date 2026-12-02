import { Curriculum } from "@/components/learn";
import { asset } from "@/lib/paths";

export const metadata = { title: "Learning path", alternates: { canonical: asset("learn/") } };
export default function Page() { return <Curriculum/>; }
