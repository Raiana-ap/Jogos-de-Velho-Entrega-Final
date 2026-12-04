import Link from "next/link";
import { exigirLoginNaPagina } from "@/lib/auth";
import { listarJogos } from "@/lib/services/jogos";
import { estrelas } from "@/lib/formularios";
import ComSuspense from "@/components/ComSuspense";

const NOTAS = {
  sinuca: "Taco, bola e feltro",
  sudoku: "Lápis e grade",
  damas: "Pretas e brancas",
  velha: "X e O contra o computador",
  memoria: "Encontre os pares",
};

export default function InicioPagina() {
  return (
    <ComSuspense>
      <Inicio />
    </ComSuspense>
  );
}

async function Inicio() {
  const usuario = await exigirLoginNaPagina();
  const jogos = listarJogos();

  return (
    <div className="hub">
      <header className="hub-head">
        <div>
          <p className="eyebrow">Olá, {usuario.nome}</p>
          <h1>Jogos de velho</h1>
        </div>
        <p className="count">{jogos.length} jogos</p>
      </header>

      {jogos.length === 0 ? (
        <p className="aviso">Nenhum jogo cadastrado ainda. Entre como administradora e use Gerenciar jogos.</p>
      ) : null}
      <nav className="cartoes-mesas" aria-label="Jogos">
        {jogos.map((jogo, indice) => (
          <Link
            key={jogo.id}
            href={`/jogos/${jogo.id}`}
            className={`mesa mesa-${jogo.componente || "em-breve"}`}
            aria-label={jogo.titulo}
          >
            <span className="mesa-index">{String(indice + 1).padStart(2, "0")}</span>
            <span className="mesa-copy">
              <span className="mesa-name">{jogo.titulo}</span>
              <span className="mesa-note">
                {NOTAS[jogo.componente] || jogo.descricao || "Em breve"}
              </span>
              <span className="mesa-meta">
                {jogo.media ? `${estrelas(jogo.media)} ${jogo.media}` : "Sem avaliações"} · {jogo.dificuldade}
              </span>
            </span>
            {!jogo.componente && <span className="etiqueta cinza">Em breve</span>}
          </Link>
        ))}
      </nav>
    </div>
  );
}
