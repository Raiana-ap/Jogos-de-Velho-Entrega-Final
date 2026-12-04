"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { chamarApi } from "@/lib/cliente";

const LINHAS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function vencedor(casas) {
  for (const [a, b, c] of LINHAS) {
    if (casas[a] && casas[a] === casas[b] && casas[a] === casas[c]) return casas[a];
  }
  return casas.every(Boolean) ? "empate" : null;
}

function jogadaDoComputador(casas) {
  for (const simbolo of ["O", "X"]) {
    for (const linha of LINHAS) {
      const valores = linha.map((i) => casas[i]);
      if (valores.filter((v) => v === simbolo).length === 2 && valores.includes(null)) {
        return linha[valores.indexOf(null)];
      }
    }
  }
  if (!casas[4]) return 4;
  const livres = casas.map((v, i) => (v ? null : i)).filter((i) => i !== null);
  return livres[Math.floor(Math.random() * livres.length)];
}

export default function JogoDaVelha({ jogoId }) {
  const router = useRouter();
  const [casas, setCasas] = useState(Array(9).fill(null));
  const [salvo, setSalvo] = useState(false);
  const fim = vencedor(casas);

  async function salvar(novasCasas) {
    const v = vencedor(novasCasas);
    if (!v) return;
    const resultado = v === "X" ? "vitória" : v === "O" ? "derrota" : "empate";
    await chamarApi("/api/partidas", "POST", { jogo_id: jogoId, resultado, jogadas: null });
    setSalvo(true);
    router.refresh();
  }

  function clicar(i) {
    if (casas[i] || fim) return;
    const novas = [...casas];
    novas[i] = "X";
    if (!vencedor(novas)) novas[jogadaDoComputador(novas)] = "O";
    setCasas(novas);
    salvar(novas);
  }

  function recomecar() {
    setCasas(Array(9).fill(null));
    setSalvo(false);
  }

  const mensagem = { X: "Você venceu!", O: "O computador venceu.", empate: "Deu velha (empate)!" }[fim];

  return (
    <div className="centro">
      <div className="tabuleiro" role="grid" aria-label="Tabuleiro do jogo da velha">
        {casas.map((valor, i) => (
          <button
            key={i}
            type="button"
            className="casa"
            onClick={() => clicar(i)}
            aria-label={`Casa ${i + 1}: ${valor || "vazia"}`}
          >
            {valor}
          </button>
        ))}
      </div>
      <p className="grande" aria-live="polite">
        {mensagem || "Sua vez: você é o X."}
      </p>
      {fim && (
        <p>
          {salvo && <span className="etiqueta">Partida salva</span>}{" "}
          <button type="button" onClick={recomecar}>
            Jogar de novo
          </button>
        </p>
      )}
    </div>
  );
}
