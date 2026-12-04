import db from "@/lib/db";
import { gerarHash } from "@/lib/auth";
import { ErroDeNegocio, NaoEncontrado } from "@/lib/erros";

const CAMPOS = "id, nome, email, data_nascimento, data_cadastro, tipo";

export function criarUsuario(dados) {
  const existe = db.prepare("SELECT id FROM usuarios WHERE email = ?").get(dados.email);
  if (existe) throw new ErroDeNegocio("Este e-mail já está cadastrado.");
  const { lastInsertRowid } = db
    .prepare("INSERT INTO usuarios (nome, email, senha_hash, data_nascimento) VALUES (?, ?, ?, ?)")
    .run(dados.nome, dados.email, gerarHash(dados.senha), dados.data_nascimento);
  return buscarPerfil(lastInsertRowid);
}

export function buscarPerfil(id) {
  const usuario = db.prepare(`SELECT ${CAMPOS} FROM usuarios WHERE id = ?`).get(id);
  if (!usuario) throw new NaoEncontrado("Usuário não encontrado.");
  return usuario;
}

export function atualizarPerfil(id, dados) {
  db.prepare("UPDATE usuarios SET nome = ?, data_nascimento = ? WHERE id = ?").run(
    dados.nome,
    dados.data_nascimento,
    id,
  );
  return buscarPerfil(id);
}
