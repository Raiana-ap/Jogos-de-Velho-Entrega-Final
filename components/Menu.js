import Link from "next/link";
import { connection } from "next/server";
import { usuarioAtual } from "@/lib/auth";
import BotaoSair from "@/components/BotaoSair";

export default async function Menu() {
  await connection();
  const usuario = await usuarioAtual();
  return (
    <header className="menu">
      <nav>
        <Link href="/" className="marca">
          Jogos de velho
        </Link>
        {usuario ? (
          <>
            <span className="usuario">{usuario.nome}</span>
            <Link href="/perfil">Meu perfil</Link>
            {usuario.tipo === "admin" && <Link href="/admin/jogos">Gerenciar jogos</Link>}
            <BotaoSair />
          </>
        ) : (
          <>
            <Link href="/login">Entrar</Link>
            <Link href="/cadastro">Criar conta</Link>
          </>
        )}
      </nav>
    </header>
  );
}
