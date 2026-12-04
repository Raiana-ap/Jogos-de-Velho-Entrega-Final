import { respostaDeErro } from "@/lib/api";
import { sair } from "@/lib/auth";

export async function POST(request) {
  try {
    await sair();
    return new Response(null, { status: 204 });
  } catch (erro) {
    return respostaDeErro(erro, request);
  }
}
