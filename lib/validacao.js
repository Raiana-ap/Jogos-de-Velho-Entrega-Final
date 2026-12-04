import { z } from "zod";

export const DIFICULDADES = ["Fácil", "Médio", "Difícil"];
export const COMPONENTES = {
  velha: "Jogo da Velha",
  memoria: "Jogo da Memória",
  sinuca: "Sinuca",
  sudoku: "Sudoku",
  damas: "Damas",
};
export const RESULTADOS = ["vitória", "empate", "derrota"];

const dataOuNulo = z.preprocess(
  (valor) => (valor === "" ? null : valor),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.").nullable(),
);

const email = z.preprocess(
  (valor) => (typeof valor === "string" ? valor.trim() : valor),
  z.email("Informe um e-mail válido.").max(100),
);

export const loginSchema = z.object({
  email,
  senha: z.string().min(1, "Informe a senha."),
});

export const cadastroSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome.").max(100),
  email,
  senha: z.string().min(6, "A senha deve ter pelo menos 6 caracteres.").max(72),
  data_nascimento: dataOuNulo,
});

export const perfilSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome.").max(100),
  data_nascimento: dataOuNulo,
});

export const jogoSchema = z.object({
  titulo: z.string().trim().min(2, "Informe o título.").max(100),
  descricao: z.string().trim().max(500).nullable(),
  regras: z.string().trim().max(1000).nullable(),
  dificuldade: z.enum(DIFICULDADES, { error: "Escolha a dificuldade." }),
  componente: z.preprocess(
    (valor) => (valor === "" ? null : valor),
    z.enum(Object.keys(COMPONENTES), { error: "Componente inválido." }).nullable(),
  ),
});

export const avaliacaoSchema = z.object({
  nota: z
    .number({ error: "Escolha de 1 a 5 estrelas." })
    .int()
    .min(1, "Escolha de 1 a 5 estrelas.")
    .max(5, "Escolha de 1 a 5 estrelas."),
});

export const comentarioSchema = z.object({
  texto: z.string().trim().min(2, "Escreva o comentário.").max(500, "Máximo de 500 caracteres."),
});

export const partidaSchema = z.object({
  jogo_id: z.number().int().positive(),
  resultado: z.enum(RESULTADOS, { error: "Resultado inválido." }),
  jogadas: z.number().int().positive().nullable(),
});
