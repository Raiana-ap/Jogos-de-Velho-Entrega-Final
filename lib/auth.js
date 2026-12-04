import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import db from "@/lib/db";
import { ErroDeNegocio } from "@/lib/erros";

const COOKIE = "sessao";
const DIAS = 7;

export function gerarHash(senha) {
  return bcrypt.hashSync(senha, 10);
}

export async function entrar(email, senha) {
  const usuario = db.prepare("SELECT * FROM usuarios WHERE email = ?").get(email);
  if (!usuario || !bcrypt.compareSync(senha, usuario.senha_hash)) {
    throw new ErroDeNegocio("E-mail ou senha incorretos.", 401);
  }
  const token = randomBytes(32).toString("hex");
  db.prepare(
    "INSERT INTO sessoes (token, usuario_id, expira_em) VALUES (?, ?, datetime('now', ?))",
  ).run(token, usuario.id, `+${DIAS} days`);
  const loja = await cookies();
  loja.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: DIAS * 24 * 60 * 60,
  });
  return { id: usuario.id, nome: usuario.nome, tipo: usuario.tipo };
}

export async function sair() {
  const loja = await cookies();
  const token = loja.get(COOKIE)?.value;
  if (token) db.prepare("DELETE FROM sessoes WHERE token = ?").run(token);
  loja.delete(COOKIE);
}

export async function usuarioAtual() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const usuario = db
    .prepare(
      `SELECT u.id, u.nome, u.email, u.tipo
       FROM sessoes s JOIN usuarios u ON u.id = s.usuario_id
       WHERE s.token = ? AND s.expira_em > datetime('now')`,
    )
    .get(token);
  return usuario ?? null;
}

export async function exigirUsuario(...tipos) {
  const usuario = await usuarioAtual();
  if (!usuario) throw new ErroDeNegocio("Faça login para continuar.", 401);
  if (tipos.length > 0 && !tipos.includes(usuario.tipo)) {
    throw new ErroDeNegocio("Você não tem permissão para esta ação.", 403);
  }
  return usuario;
}

export async function exigirLoginNaPagina(...tipos) {
  await connection();
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/login");
  if (tipos.length > 0 && !tipos.includes(usuario.tipo)) redirect("/");
  return usuario;
}
