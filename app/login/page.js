import Link from "next/link";
import Formulario from "@/components/Formulario";

const campos = [
  { nome: "email", rotulo: "E-mail", tipo: "email" },
  { nome: "senha", rotulo: "Senha", tipo: "password" },
];

export default function PaginaLogin() {
  return (
    <div>
      <p className="eyebrow">Jogos de velho</p>
      <h1>Entrar</h1>
      <p>Use a conta de exemplo ou a que você cadastrou para abrir as mesas, dar nota e comentar.</p>
      <Formulario campos={campos} url="/api/auth/login" destino="/" textoBotao="Entrar" />
      <p>
        Ainda não tem conta? <Link href="/cadastro">Cadastre-se</Link>
      </p>
    </div>
  );
}
