import { connection } from "next/server";
import { lerCorpo, lerId, respostaDeErro } from "@/lib/api";
import { comentarioSchema } from "@/lib/validacao";
import { comentar, listarComentarios } from "@/lib/services/jogos";
import { exigirUsuario } from "@/lib/auth";

export async function GET(request, { params }) {
  await connection();
  try {
    await exigirUsuario();
    const jogoId = await lerId(params);
    return Response.json(listarComentarios(jogoId));
  } catch (erro) {
    return respostaDeErro(erro, request);
  }
}

export async function POST(request, { params }) {
  try {
    const usuario = await exigirUsuario();
    const jogoId = await lerId(params);
    const { texto } = await lerCorpo(request, comentarioSchema);
    return Response.json(comentar(jogoId, texto, usuario), { status: 201 });
  } catch (erro) {
    return respostaDeErro(erro, request);
  }
}
