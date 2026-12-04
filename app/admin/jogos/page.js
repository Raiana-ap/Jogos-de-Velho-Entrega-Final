import Link from "next/link";
import { exigirLoginNaPagina } from "@/lib/auth";
import { listarJogos } from "@/lib/services/jogos";
import { COMPONENTES } from "@/lib/validacao";
import { camposJogo } from "@/lib/formularios";
import Formulario from "@/components/Formulario";
import BotaoAcao from "@/components/BotaoAcao";
import ComSuspense from "@/components/ComSuspense";

export default function AdminJogosPagina() {
  return (
    <ComSuspense>
      <AdminJogos />
    </ComSuspense>
  );
}

async function AdminJogos() {
  await exigirLoginNaPagina("admin");
  const jogos = listarJogos();

  return (
    <div>
      <h1>Gerenciar jogos</h1>
      <div className="tabela-rolagem">
        <table>
          <thead>
            <tr>
              <th>Jogo</th>
              <th>Programado</th>
              <th>Partidas</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {jogos.map((j) => (
              <tr key={j.id}>
                <td>
                  <Link href={`/jogos/${j.id}`}>{j.titulo}</Link>
                </td>
                <td>{COMPONENTES[j.componente] || "Em breve"}</td>
                <td>{j.total_partidas}</td>
                <td>
                  <BotaoAcao
                    url={`/api/jogos/${j.id}`}
                    metodo="DELETE"
                    texto="Remover"
                    confirmar={`Remover "${j.titulo}"? Partidas, avaliações e comentários também serão apagados.`}
                    perigo
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="lista-admin">
        {jogos.map((j) => (
          <li key={j.id} className="cartao admin-jogo">
            <div>
              <Link href={`/jogos/${j.id}`}>{j.titulo}</Link>
              <p>
                {COMPONENTES[j.componente] || "Em breve"} · {j.total_partidas}{" "}
                {j.total_partidas === 1 ? "partida" : "partidas"}
              </p>
            </div>
            <BotaoAcao
              url={`/api/jogos/${j.id}`}
              metodo="DELETE"
              texto="Remover"
              confirmar={`Remover "${j.titulo}"? Partidas, avaliações e comentários também serão apagados.`}
              perigo
            />
          </li>
        ))}
      </ul>
      <h2>Novo jogo</h2>
      <Formulario campos={camposJogo} url="/api/jogos" textoBotao="Cadastrar jogo" />
    </div>
  );
}
