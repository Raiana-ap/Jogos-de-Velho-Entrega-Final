"use client";

import JogoLegado from "@/components/JogoLegado";

export default function JogoSudoku({ jogoId }) {
  return <JogoLegado jogoId={jogoId} pasta="sudoku" titulo="Sudoku" />;
}
