import { z, ZodError } from "zod";
import { ErroDeNegocio } from "@/lib/erros";
import { log } from "@/lib/logger";

export async function lerId(params) {
  const { id } = await params;
  const numero = Number(id);
  if (!Number.isInteger(numero) || numero <= 0) {
    throw new ErroDeNegocio("ID inválido.", 400);
  }
  return numero;
}

export async function lerCorpo(request, schema) {
  let corpo;
  try {
    corpo = await request.json();
  } catch {
    throw new ErroDeNegocio("O corpo da requisição deve ser um JSON válido.", 400);
  }
  return schema.parse(corpo);
}

export function respostaDeErro(erro, request) {
  if (erro instanceof ZodError) {
    return Response.json(
      { erro: "Dados inválidos.", campos: z.flattenError(erro).fieldErrors },
      { status: 400 },
    );
  }
  if (erro instanceof ErroDeNegocio) {
    return Response.json({ erro: erro.message }, { status: erro.status });
  }
  if (erro?.code === "SQLITE_CONSTRAINT_UNIQUE") {
    return Response.json({ erro: "Já existe um cadastro com esses dados." }, { status: 409 });
  }
  log.erro(`${request.method} ${request.nextUrl.pathname}`, erro);
  return Response.json({ erro: "Erro interno no servidor." }, { status: 500 });
}
