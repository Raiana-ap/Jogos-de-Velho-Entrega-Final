import { COMPONENTES, DIFICULDADES } from "@/lib/validacao";

export const camposCadastro = [
  { nome: "nome", rotulo: "Seu nome" },
  { nome: "email", rotulo: "E-mail", tipo: "email" },
  { nome: "senha", rotulo: "Senha (mínimo 6 caracteres)", tipo: "password" },
  { nome: "data_nascimento", rotulo: "Data de nascimento (opcional)", tipo: "date", opcional: true },
];

export const camposPerfil = [
  { nome: "nome", rotulo: "Nome" },
  { nome: "data_nascimento", rotulo: "Data de nascimento", tipo: "date", opcional: true },
];

export const camposJogo = [
  { nome: "titulo", rotulo: "Título" },
  { nome: "descricao", rotulo: "Descrição", tipo: "textarea", opcional: true },
  { nome: "regras", rotulo: "Regras", tipo: "textarea", opcional: true },
  {
    nome: "dificuldade",
    rotulo: "Dificuldade",
    tipo: "select",
    opcoes: DIFICULDADES.map((d) => ({ valor: d, texto: d })),
  },
  {
    nome: "componente",
    rotulo: "Jogo programado (deixe em branco se ainda não existe)",
    tipo: "select",
    opcional: true,
    opcoes: Object.entries(COMPONENTES).map(([valor, texto]) => ({ valor, texto })),
  },
];

export const camposComentario = [{ nome: "texto", rotulo: "Deixe seu comentário", tipo: "textarea" }];

export const estrelas = (nota) => "★".repeat(Math.round(nota)) + "☆".repeat(5 - Math.round(nota));
