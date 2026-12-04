import { exigirLoginNaPagina } from "@/lib/auth";
import { buscarPerfil } from "@/lib/services/usuarios";
import { listarMinhasPartidas } from "@/lib/services/partidas";
import { camposPerfil } from "@/lib/formularios";
import Formulario from "@/components/Formulario";
import ComSuspense from "@/components/ComSuspense";

export default function PerfilPagina() {
  return (
    <ComSuspense>
      <Perfil />
    </ComSuspense>
  );
}

async function Perfil() {
  const usuario = await exigirLoginNaPagina();
  const perfil = buscarPerfil(usuario.id);
  const partidas = listarMinhasPartidas(usuario);

  return (
    <div>
      <h1>Meu perfil</h1>
      <p>
        {perfil.email} · cadastrado em {perfil.data_cadastro}
      </p>
      <Formulario
        key={JSON.stringify(perfil)}
        campos={camposPerfil}
        valores={perfil}
        url="/api/perfil"
        metodo="PUT"
        destino="/perfil"
      />
      <h2>Minhas últimas partidas</h2>
      {partidas.length === 0 ? (
        <p>Você ainda não jogou.</p>
      ) : (
        <ul>
          {partidas.map((p) => (
            <li key={p.id}>
              {p.data}: {p.titulo} · {p.resultado} · {p.pontuacao} pontos
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
