"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { chamarApi } from "@/lib/cliente";

export default function Estrelas({ jogoId, notaAtual }) {
  const router = useRouter();
  const [nota, setNota] = useState(notaAtual);

  async function avaliar(n) {
    setNota(n);
    await chamarApi(`/api/jogos/${jogoId}/avaliacao`, "PUT", { nota: n });
    router.refresh();
  }

  return (
    <div role="radiogroup" aria-label="Sua avaliação">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className="estrela"
          role="radio"
          aria-checked={nota === n}
          aria-label={`${n} estrela(s)`}
          onClick={() => avaliar(n)}
        >
          {nota && n <= nota ? "★" : "☆"}
        </button>
      ))}
    </div>
  );
}
