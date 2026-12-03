import Link from "next/link";
import { PAGES, SITE_NAME } from "@/lib/site";
export default function Footer() {
  return (
    <footer className="foot"><div className="wrap">
      <nav aria-label="Pages d’information">{PAGES.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav>
      <p>© {new Date().getFullYear()} {SITE_NAME} · Zwa Ndako na Yo na Pete</p>
    </div></footer>
  );
}
