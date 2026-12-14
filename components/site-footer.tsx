import Link from "next/link";
export function SiteFooter() {
  return (
    <footer className="minimal-footer">
      <div className="page-shell">
        <span>© {new Date().getFullYear()} VAMZ</span>
        <span>Sitio independiente de Mojang y Microsoft</span>
        <Link href="/privacidad">Privacidad</Link>
      </div>
    </footer>
  );
}
