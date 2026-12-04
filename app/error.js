"use client";

export default function Erro({ reset }) {
  return (
    <div>
      <h1>Algo deu errado</h1>
      <p className="alerta">Não foi possível carregar esta página.</p>
      <button type="button" onClick={() => reset()}>
        Tentar novamente
      </button>
    </div>
  );
}
