const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const fs = require("node:fs");
const path = require("node:path");

const caminho = process.env.DATABASE_PATH || "data/jogos-de-velho.db";
fs.mkdirSync(path.dirname(caminho), { recursive: true });
const db = new Database(caminho);
db.pragma("foreign_keys = ON");
db.exec(fs.readFileSync(path.join(__dirname, "..", "db", "schema.sql"), "utf-8"));

db.exec(`
DELETE FROM comentarios; DELETE FROM avaliacoes; DELETE FROM partidas; DELETE FROM jogos;
DELETE FROM sessoes; DELETE FROM usuarios;
DELETE FROM sqlite_sequence;
`);

const inserirUsuario = db.prepare(
  "INSERT INTO usuarios (nome, email, senha_hash, data_nascimento, tipo) VALUES (?, ?, ?, ?, ?)",
);
inserirUsuario.run("Raiana (admin)", "raiana@jogosdevelho.com", bcrypt.hashSync("admin123", 10), null, "admin");
inserirUsuario.run("Vó Cida", "cida@exemplo.com", bcrypt.hashSync("cida123", 10), "1950-03-12", "comum");
inserirUsuario.run("Seu Pedro", "pedro@exemplo.com", bcrypt.hashSync("pedro123", 10), "1948-08-30", "comum");

const inserirJogo = db.prepare(
  "INSERT INTO jogos (titulo, descricao, regras, dificuldade, componente, id_adm) VALUES (?, ?, ?, ?, ?, 1)",
);
inserirJogo.run(
  "Sinuca",
  "Mesa 8-ball com taco, física e dois jogadores no mesmo computador.",
  "Arraste a bola branca para trás para mirar. Lisas e listradas; a bola 8 só no final.",
  "Médio",
  "sinuca",
);
inserirJogo.run(
  "Sudoku",
  "Grade 9×9 gerada na hora, com três níveis e cronômetro.",
  "Preencha as células vazias com 1 a 9 sem repetir na linha, na coluna ou no bloco 3×3.",
  "Médio",
  "sudoku",
);
inserirJogo.run(
  "Damas",
  "Tabuleiro 8×8 para dois jogadores, com captura obrigatória e damas.",
  "Ande na diagonal. Captura é obrigatória. Na última fileira a peça vira dama.",
  "Médio",
  "damas",
);
inserirJogo.run(
  "Jogo da Velha",
  "O clássico jogo de X e O contra o computador.",
  "Você é o X. Marque três casas em linha (na horizontal, vertical ou diagonal) antes do computador.",
  "Fácil",
  "velha",
);
inserirJogo.run(
  "Jogo da Memória",
  "Encontre os pares de figuras.",
  "Clique em duas cartas. Se forem iguais, elas ficam viradas. Encontre todos os pares com o menor número de jogadas.",
  "Médio",
  "memoria",
);
inserirJogo.run("Dominó", "Em breve!", "Ligue as peças com o mesmo número.", "Médio", null);

const inserirPartida = db.prepare("INSERT INTO partidas (usuario_id, jogo_id, resultado, pontuacao) VALUES (?, ?, ?, ?)");
inserirPartida.run(2, 4, "vitória", 10);
inserirPartida.run(2, 5, "vitória", 70);
inserirPartida.run(3, 4, "empate", 5);

const inserirAvaliacao = db.prepare("INSERT INTO avaliacoes (usuario_id, jogo_id, nota) VALUES (?, ?, ?)");
inserirAvaliacao.run(2, 1, 5);
inserirAvaliacao.run(3, 1, 4);
inserirAvaliacao.run(2, 4, 5);
inserirAvaliacao.run(2, 5, 4);

db.prepare("INSERT INTO comentarios (usuario_id, jogo_id, texto) VALUES (?, ?, ?)").run(
  2,
  1,
  "A mesa ficou bonita, joguei com meu neto!",
);

console.log("Banco populado com dados de exemplo em", caminho);
