import Link from "next/link";
export default function NotFound() {
  return <section className="panel empty"><h1>Page not found</h1><p>This study page may have moved.</p><Link className="btn primary" href="/">Back to overview</Link></section>;
}
