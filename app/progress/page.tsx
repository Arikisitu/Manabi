import { ProgressPage } from "@/components/personal";
import { asset } from "@/lib/paths";

export const metadata = { title: "My progress", alternates: { canonical: asset("progress/") } };
export default function Page() { return <ProgressPage/>; }
