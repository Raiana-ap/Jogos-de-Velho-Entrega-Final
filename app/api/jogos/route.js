import { connection } from "next/server";
import { lerCorpo, respostaDeErro } from "@/lib/api";
import { jogoSchema } from "@/lib/validacao";
import { criarJogo, listarJogos } from "@/lib/services/jogos";
import { exigirUsuario } from "@/lib/auth";

export async function GET(request) {
  await connection();
  try {
    await exigirUsuario();
    return Response.json(listarJogos());
  } catch (erro) {
    return respostaDeErro(erro, request);
  }
}

export async function POST(request) {
  try {
    const usuario = await exigirUsuario("admin");
    const dados = await lerCorpo(request, jogoSchema);
    return Response.json(criarJogo(dados, usuario), { status: 201 });
  } catch (erro) {
    return respostaDeErro(erro, request);
  }
}
