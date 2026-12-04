import { lerId, respostaDeErro } from "@/lib/api";
import { excluirComentario } from "@/lib/services/jogos";
import { exigirUsuario } from "@/lib/auth";

export async function DELETE(request, { params }) {
  try {
    const usuario = await exigirUsuario();
    const id = await lerId(params);
    excluirComentario(id, usuario);
    return new Response(null, { status: 204 });
  } catch (erro) {
    return respostaDeErro(erro, request);
  }
}
