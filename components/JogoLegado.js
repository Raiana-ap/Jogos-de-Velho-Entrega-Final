"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { chamarApi } from "@/lib/cliente";

export default function JogoLegado({ jogoId, pasta, titulo }) {
  const router = useRouter();

  useEffect(() => {
    function onMensagem(evento) {
      if (evento.origin !== window.location.origin) return;
      if (evento.data?.tipo !== "partida-encerrada") return;
      const resultado = evento.data.resultado;
      if (!resultado) return;
      chamarApi("/api/partidas", "POST", { jogo_id: jogoId, resultado, jogadas: null }).then(() => {
        router.refresh();
      });
    }

    window.addEventListener("message", onMensagem);
    return () => window.removeEventListener("message", onMensagem);
  }, [jogoId, router]);

  return (
    <div className="palco-legado">
      <iframe
        className="palco-frame"
        title={titulo || pasta}
        src={`/legado/${pasta}/index.html`}
      />
    </div>
  );
}
