import Link from "next/link";
import { camposCadastro } from "@/lib/formularios";
import Formulario from "@/components/Formulario";

export default function PaginaCadastro() {
  return (
    <div>
      <p className="eyebrow">Jogos de velho</p>
      <h1>Criar conta</h1>
      <p>Com a conta você registra partidas, avalia cada jogo de 1 a 5 estrelas e deixa comentário.</p>
      <Formulario campos={camposCadastro} url="/api/auth/cadastro" destino="/" textoBotao="Criar conta" />
      <p>
        Já tem conta? <Link href="/login">Entrar</Link>
      </p>
    </div>
  );
}
