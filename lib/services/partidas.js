import db from "@/lib/db";
import { ErroDeNegocio } from "@/lib/erros";
import { buscarJogo } from "@/lib/services/jogos";

function calcularPontos(componente, resultado, jogadas) {
  if (componente === "memoria") {
    if (!jogadas || jogadas < 8) throw new ErroDeNegocio("Informe o número de jogadas (no mínimo 8).", 400);
    return Math.max(10, 100 - (jogadas - 8) * 5);
  }
  if (componente === "sudoku") {
    return { vitória: 20, empate: 0, derrota: 0 }[resultado];
  }
  return { vitória: 10, empate: 5, derrota: 0 }[resultado];
}

export function registrarPartida(dados, usuario) {
  const jogo = buscarJogo(dados.jogo_id);
  if (!jogo.componente) throw new ErroDeNegocio("Este jogo ainda não está disponível.");
  const pontuacao = calcularPontos(jogo.componente, dados.resultado, dados.jogadas);
  const { lastInsertRowid } = db
    .prepare("INSERT INTO partidas (usuario_id, jogo_id, resultado, pontuacao) VALUES (?, ?, ?, ?)")
    .run(usuario.id, jogo.id, dados.resultado, pontuacao);
  return db.prepare("SELECT * FROM partidas WHERE id = ?").get(lastInsertRowid);
}

export function listarMinhasPartidas(usuario) {
  return db
    .prepare(
      `SELECT p.*, j.titulo FROM partidas p JOIN jogos j ON j.id = p.jogo_id
       WHERE p.usuario_id = ? ORDER BY p.id DESC LIMIT 20`,
    )
    .all(usuario.id);
}

export function rankingDoJogo(jogoId) {
  return db
    .prepare(
      `SELECT u.nome, MAX(p.pontuacao) AS recorde FROM partidas p
       JOIN usuarios u ON u.id = p.usuario_id
       WHERE p.jogo_id = ? GROUP BY u.id ORDER BY recorde DESC LIMIT 5`,
    )
    .all(jogoId);
}
