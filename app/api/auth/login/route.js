import { lerCorpo, respostaDeErro } from "@/lib/api";
import { loginSchema } from "@/lib/validacao";
import { entrar } from "@/lib/auth";

export async function POST(request) {
  try {
    const { email, senha } = await lerCorpo(request, loginSchema);
    return Response.json(await entrar(email, senha));
  } catch (erro) {
    return respostaDeErro(erro, request);
  }
}
