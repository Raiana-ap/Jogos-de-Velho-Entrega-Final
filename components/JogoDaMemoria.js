"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { chamarApi } from "@/lib/cliente";

const FIGURAS = ["🌻", "🐓", "☕", "🧶", "🎻", "🍎", "🐈", "🏡"];

function embaralhar() {
  return [...FIGURAS, ...FIGURAS]
    .map((figura) => ({ figura, ordem: Math.random() }))
    .sort((a, b) => a.ordem - b.ordem)
    .map((c, i) => ({ id: i, figura: c.figura }));
}

export default function JogoDaMemoria({ jogoId }) {
  const router = useRouter();
  const [cartas, setCartas] = useState(null);
  const [abertas, setAbertas] = useState([]);
  const [achadas, setAchadas] = useState([]);
  const [jogadas, setJogadas] = useState(0);
  const [pontos, setPontos] = useState(null);
  const terminou = achadas.length === FIGURAS.length;

  async function clicar(carta) {
    if (abertas.length === 2 || abertas.includes(carta.id) || achadas.includes(carta.figura)) return;
    const novas = [...abertas, carta.id];
    setAbertas(novas);
    if (novas.length < 2) return;
    const total = jogadas + 1;
    setJogadas(total);
    const [a, b] = novas.map((id) => cartas[id]);
    if (a.figura === b.figura) {
      const novasAchadas = [...achadas, a.figura];
      setAchadas(novasAchadas);
      setAbertas([]);
      if (novasAchadas.length === FIGURAS.length) {
        const resposta = await chamarApi("/api/partidas", "POST", {
          jogo_id: jogoId,
          resultado: "vitória",
          jogadas: total,
        });
        if (resposta.ok) setPontos(resposta.dados.pontuacao);
        router.refresh();
      }
    } else {
      setTimeout(() => setAbertas([]), 900);
    }
  }

  function recomecar() {
    setCartas(embaralhar());
    setAbertas([]);
    setAchadas([]);
    setJogadas(0);
    setPontos(null);
  }

  if (!cartas) {
    return (
      <div className="centro">
        <button type="button" className="grande" onClick={recomecar}>
          Começar
        </button>
      </div>
    );
  }

  return (
    <div className="centro">
      <p className="grande">
        Jogadas: {jogadas} · Pares: {achadas.length} de {FIGURAS.length}
      </p>
      <div className="memoria">
        {cartas.map((c) => {
          const visivel = abertas.includes(c.id) || achadas.includes(c.figura);
          return (
            <button
              key={c.id}
              type="button"
              className={`carta ${visivel ? "virada" : ""}`}
              onClick={() => clicar(c)}
              aria-label={visivel ? c.figura : "Carta virada para baixo"}
            >
              {visivel ? c.figura : "?"}
            </button>
          );
        })}
      </div>
      {terminou && (
        <p className="grande" aria-live="polite">
          Parabéns! {pontos !== null && `${pontos} pontos.`}{" "}
          <button type="button" onClick={recomecar}>
            Jogar de novo
          </button>
        </p>
      )}
    </div>
  );
}
