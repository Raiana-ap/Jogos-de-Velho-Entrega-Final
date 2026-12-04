import { connection } from "next/server";
import { lerCorpo, respostaDeErro } from "@/lib/api";
import { perfilSchema } from "@/lib/validacao";
import { atualizarPerfil, buscarPerfil } from "@/lib/services/usuarios";
import { exigirUsuario } from "@/lib/auth";

export async function GET(request) {
  await connection();
  try {
    const usuario = await exigirUsuario();
    return Response.json(buscarPerfil(usuario.id));
  } catch (erro) {
    return respostaDeErro(erro, request);
  }
}

export async function PUT(request) {
  try {
    const usuario = await exigirUsuario();
    const dados = await lerCorpo(request, perfilSchema);
    return Response.json(atualizarPerfil(usuario.id, dados));
  } catch (erro) {
    return respostaDeErro(erro, request);
  }
}
