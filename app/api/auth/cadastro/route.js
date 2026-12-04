import { lerCorpo, respostaDeErro } from "@/lib/api";
import { cadastroSchema } from "@/lib/validacao";
import { criarUsuario } from "@/lib/services/usuarios";
import { entrar } from "@/lib/auth";

export async function POST(request) {
  try {
    const dados = await lerCorpo(request, cadastroSchema);
    criarUsuario(dados);
    const usuario = await entrar(dados.email, dados.senha);
    return Response.json(usuario, { status: 201 });
  } catch (erro) {
    return respostaDeErro(erro, request);
  }
}
