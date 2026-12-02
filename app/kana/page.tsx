import "@fontsource-variable/noto-sans-jp";
import { KanaStudio } from "@/components/kana";
import { asset } from "@/lib/paths";

export const metadata = { title: "Kana studio", alternates: { canonical: asset("kana/") } };
export default function Page() { return <KanaStudio/>; }
