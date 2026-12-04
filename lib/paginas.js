import { notFound } from "next/navigation";
import { NaoEncontrado } from "@/lib/erros";

export async function buscarOu404(params, buscar) {
  const { id } = await params;
  const numero = Number(id);
  if (!Number.isInteger(numero) || numero <= 0) notFound();
  try {
    return buscar(numero);
  } catch (erro) {
    if (erro instanceof NaoEncontrado) notFound();
    throw erro;
  }
}
