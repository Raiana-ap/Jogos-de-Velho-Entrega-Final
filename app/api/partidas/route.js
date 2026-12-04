import { connection } from "next/server";
import { lerCorpo, respostaDeErro } from "@/lib/api";
import { partidaSchema } from "@/lib/validacao";
import { listarMinhasPartidas, registrarPartida } from "@/lib/services/partidas";
import { exigirUsuario } from "@/lib/auth";

export async function GET(request) {
  await connection();
  try {
    const usuario = await exigirUsuario();
    return Response.json(listarMinhasPartidas(usuario));
  } catch (erro) {
    return respostaDeErro(erro, request);
  }
}

export async function POST(request) {
  try {
    const usuario = await exigirUsuario();
    const dados = await lerCorpo(request, partidaSchema);
    return Response.json(registrarPartida(dados, usuario), { status: 201 });
  } catch (erro) {
    return respostaDeErro(erro, request);
  }
}
