import Link from "next/link";
import { exigirLoginNaPagina } from "@/lib/auth";
import { buscarOu404 } from "@/lib/paginas";
import { buscarJogo, listarComentarios, minhaNota } from "@/lib/services/jogos";
import { rankingDoJogo } from "@/lib/services/partidas";
import { camposComentario, estrelas } from "@/lib/formularios";
import Formulario from "@/components/Formulario";
import BotaoAcao from "@/components/BotaoAcao";
import Estrelas from "@/components/Estrelas";
import JogoDaVelha from "@/components/JogoDaVelha";
import JogoDaMemoria from "@/components/JogoDaMemoria";
import JogoSinuca from "@/components/JogoSinuca";
import JogoSudoku from "@/components/JogoSudoku";
import JogoDamas from "@/components/JogoDamas";
import ComSuspense from "@/components/ComSuspense";

const JOGOS = {
  velha: JogoDaVelha,
  memoria: JogoDaMemoria,
  sinuca: JogoSinuca,
  sudoku: JogoSudoku,
  damas: JogoDamas,
};

export default function PaginaJogo({ params }) {
  return (
    <ComSuspense>
      <JogoDetalhe params={params} />
    </ComSuspense>
  );
}

async function JogoDetalhe({ params }) {
  const usuario = await exigirLoginNaPagina();
  const jogo = await buscarOu404(params, buscarJogo);
  const comentarios = listarComentarios(jogo.id);
  const ranking = rankingDoJogo(jogo.id);
  const Jogo = JOGOS[jogo.componente];

  return (
    <div>
      <Link href="/">← Todos os jogos</Link>
      <h1>{jogo.titulo}</h1>
      <p>{jogo.regras}</p>
      {Jogo ? <Jogo jogoId={jogo.id} /> : <p className="aviso">Este jogo estará disponível em breve.</p>}
      <h2>Avaliação</h2>
      <p>
        Média:{" "}
        {jogo.media ? (
          <span className="estrelas">
            {estrelas(jogo.media)} ({jogo.media})
          </span>
        ) : (
          "sem avaliações"
        )}{" "}
        · {jogo.total_avaliacoes} avaliação(ões)
      </p>
      <p>Sua nota:</p>
      <Estrelas jogoId={jogo.id} notaAtual={minhaNota(jogo.id, usuario)} />
      {ranking.length > 0 && (
        <>
          <h2>Melhores pontuações</h2>
          <ol>
            {ranking.map((r) => (
              <li key={`${r.nome}-${r.recorde}`}>
                {r.nome}: {r.recorde} pontos
              </li>
            ))}
          </ol>
        </>
      )}
      <h2>Comentários</h2>
      <Formulario
        campos={camposComentario}
        url={`/api/jogos/${jogo.id}/comentarios`}
        textoBotao="Publicar comentário"
      />
      {comentarios.map((c) => (
        <div key={c.id} className="cartao comentario">
          <strong>{c.usuario_nome}</strong> <small>{c.data}</small>
          <p>{c.texto}</p>
          {(c.usuario_id === usuario.id || usuario.tipo === "admin") && (
            <BotaoAcao
              url={`/api/comentarios/${c.id}`}
              metodo="DELETE"
              texto="Apagar"
              confirmar="Apagar este comentário?"
              perigo
            />
          )}
        </div>
      ))}
    </div>
  );
}
