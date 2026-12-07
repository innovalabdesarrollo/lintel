import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lintel · Extractor RFP",
  description: "Análisis de RFP contra checklist de especificaciones Lintel",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header className="topbar">
          <div className="container topbar-inner">
            <Link className="brand" href="/">
              Lintel <span>RFP</span>
            </Link>
            <nav className="nav">
              <Link href="/">Proyectos</Link>
              <Link href="/checklist">Checklist</Link>
            </nav>
          </div>
        </header>
        <main className="container stack">{children}</main>
      </body>
    </html>
  );
}
