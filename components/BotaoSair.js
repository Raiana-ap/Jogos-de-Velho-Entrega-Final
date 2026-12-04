"use client";

import { useRouter } from "next/navigation";
import { chamarApi } from "@/lib/cliente";

export default function BotaoSair() {
  const router = useRouter();

  async function sair() {
    await chamarApi("/api/auth/logout", "POST");
    router.push("/login");
    router.refresh();
  }

  return (
    <button type="button" onClick={sair} className="botao-secundario">
      Sair
    </button>
  );
}
