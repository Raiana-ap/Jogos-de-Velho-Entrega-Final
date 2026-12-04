import { lerCorpo, lerId, respostaDeErro } from "@/lib/api";
import { avaliacaoSchema } from "@/lib/validacao";
import { avaliarJogo } from "@/lib/services/jogos";
import { exigirUsuario } from "@/lib/auth";

export async function PUT(request, { params }) {
  try {
    const usuario = await exigirUsuario();
    const jogoId = await lerId(params);
    const { nota } = await lerCorpo(request, avaliacaoSchema);
    return Response.json(avaliarJogo(jogoId, nota, usuario));
  } catch (erro) {
    return respostaDeErro(erro, request);
  }
}
