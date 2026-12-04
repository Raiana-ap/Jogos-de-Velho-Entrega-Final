import { Suspense } from "react";
import "@fontsource-variable/outfit";
import "@fontsource-variable/fraunces";
import "./globals.css";
import Menu from "@/components/Menu";

export const metadata = {
  title: "Jogos de velho",
  description: "Coletânea de passatempos clássicos com avaliações e ranking",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <Suspense fallback={<header className="menu" />}>
          <Menu />
        </Suspense>
        <main className="container">
          <Suspense fallback={<p>Carregando...</p>}>{children}</Suspense>
        </main>
      </body>
    </html>
  );
}
