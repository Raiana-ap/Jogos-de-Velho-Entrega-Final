import { connection } from "next/server";
import { lerId, respostaDeErro } from "@/lib/api";
import { buscarJogo, excluirJogo } from "@/lib/services/jogos";
import { exigirUsuario } from "@/lib/auth";

export async function GET(request, { params }) {
  await connection();
  try {
    await exigirUsuario();
    const id = await lerId(params);
    return Response.json(buscarJogo(id));
  } catch (erro) {
    return respostaDeErro(erro, request);
  }
}

export async function DELETE(request, { params }) {
  try {
    await exigirUsuario("admin");
    const id = await lerId(params);
    excluirJogo(id);
    return new Response(null, { status: 204 });
  } catch (erro) {
    return respostaDeErro(erro, request);
  }
}
