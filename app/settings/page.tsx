import { SettingsPage } from "@/components/personal";
import { asset } from "@/lib/paths";

export const metadata = { title: "Settings", alternates: { canonical: asset("settings/") } };
export default function Page() { return <SettingsPage/>; }
