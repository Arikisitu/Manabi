import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { asset, origin } from "@/lib/paths";
import { AppProvider } from "@/components/state";
import { Shell } from "@/components/shell";

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: { default: "Manabi · Learn Japanese", template: "%s · Manabi" },
  description: "Learn Japanese from kana through JLPT N1 with English and Hinglish lessons, flashcards, handwriting, and quizzes.",
  manifest: asset("manifest.webmanifest"),
  icons: { icon: asset("images/mark.svg"), apple: asset("images/icon-192.png") },
  openGraph: { title: "Manabi · Learn Japanese", description: "Japanese lessons and practice in English and Hinglish.", type: "website", images: [asset("images/og.png")] },
  alternates: { canonical: asset("") },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#24553e" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning>
    <body>
      <script dangerouslySetInnerHTML={{__html:"try{const t=JSON.parse(localStorage.getItem('manabi-v1')||'{}').settings?.theme; if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch{}"}} />
      <a className="skip-link" href="#main">Skip to main content</a>
      <AppProvider><Shell>{children}</Shell></AppProvider>
    </body>
  </html>;
}
