import db from "@/lib/db";
import { ErroDeNegocio, NaoEncontrado } from "@/lib/erros";

const SELECT_JOGO = `
SELECT j.*,
  (SELECT ROUND(AVG(nota), 1) FROM avaliacoes WHERE jogo_id = j.id) AS media,
  (SELECT COUNT(*) FROM avaliacoes WHERE jogo_id = j.id) AS total_avaliacoes,
  (SELECT COUNT(*) FROM partidas WHERE jogo_id = j.id) AS total_partidas
FROM jogos j`;

export function listarJogos() {
  return db.prepare(`${SELECT_JOGO} ORDER BY j.componente IS NULL, j.id`).all();
}

export function buscarJogo(id) {
  const jogo = db.prepare(`${SELECT_JOGO} WHERE j.id = ?`).get(id);
  if (!jogo) throw new NaoEncontrado("Jogo não encontrado.");
  return jogo;
}

export function criarJogo(dados, admin) {
  const existe = db.prepare("SELECT id FROM jogos WHERE titulo = ?").get(dados.titulo);
  if (existe) throw new ErroDeNegocio("Já existe um jogo com este título.");
  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO jogos (titulo, descricao, regras, dificuldade, componente, id_adm)
       VALUES (@titulo, @descricao, @regras, @dificuldade, @componente, @id_adm)`,
    )
    .run({ ...dados, id_adm: admin.id });
  return buscarJogo(lastInsertRowid);
}

export function excluirJogo(id) {
  buscarJogo(id);
  db.prepare("DELETE FROM jogos WHERE id = ?").run(id);
}

export function avaliarJogo(jogoId, nota, usuario) {
  buscarJogo(jogoId);
  db.prepare(
    `INSERT INTO avaliacoes (usuario_id, jogo_id, nota) VALUES (?, ?, ?)
     ON CONFLICT (usuario_id, jogo_id) DO UPDATE SET nota = excluded.nota, data = date('now', 'localtime')`,
  ).run(usuario.id, jogoId, nota);
  return buscarJogo(jogoId);
}

export function minhaNota(jogoId, usuario) {
  return (
    db.prepare("SELECT nota FROM avaliacoes WHERE jogo_id = ? AND usuario_id = ?").get(jogoId, usuario.id)
      ?.nota ?? null
  );
}

export function listarComentarios(jogoId) {
  return db
    .prepare(
      `SELECT c.*, u.nome AS usuario_nome FROM comentarios c
       JOIN usuarios u ON u.id = c.usuario_id WHERE c.jogo_id = ? ORDER BY c.id DESC`,
    )
    .all(jogoId);
}

export function comentar(jogoId, texto, usuario) {
  buscarJogo(jogoId);
  const { lastInsertRowid } = db
    .prepare("INSERT INTO comentarios (usuario_id, jogo_id, texto) VALUES (?, ?, ?)")
    .run(usuario.id, jogoId, texto);
  return db.prepare("SELECT * FROM comentarios WHERE id = ?").get(lastInsertRowid);
}

export function excluirComentario(id, usuario) {
  const comentario = db.prepare("SELECT * FROM comentarios WHERE id = ?").get(id);
  if (!comentario) throw new NaoEncontrado("Comentário não encontrado.");
  if (comentario.usuario_id !== usuario.id && usuario.tipo !== "admin") {
    throw new ErroDeNegocio("Você só pode apagar os seus comentários.", 403);
  }
  db.prepare("DELETE FROM comentarios WHERE id = ?").run(id);
}
