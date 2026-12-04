import Link from "next/link";

export default function NaoEncontrada() {
  return (
    <div>
      <h1>Página não encontrada</h1>
      <p>O endereço acessado não existe ou o registro foi excluído.</p>
      <Link href="/">Voltar para o início</Link>
    </div>
  );
}
