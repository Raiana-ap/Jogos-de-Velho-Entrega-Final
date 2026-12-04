-- Script de criação das tabelas (SQLite)
-- "IF NOT EXISTS" permite rodar o script várias vezes sem erro.
-- As tabelas Comum e Adm da proposta viraram a coluna "tipo"

CREATE TABLE IF NOT EXISTS usuarios (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  nome            TEXT NOT NULL,
  email           TEXT NOT NULL UNIQUE,
  senha_hash      TEXT NOT NULL,
  data_nascimento TEXT,
  data_cadastro   TEXT NOT NULL DEFAULT (date('now', 'localtime')),
  tipo            TEXT NOT NULL DEFAULT 'comum' CHECK (tipo IN ('comum', 'admin'))
);

CREATE TABLE IF NOT EXISTS sessoes (
  token      TEXT PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  expira_em  TEXT NOT NULL
);

-- "componente" diz qual jogo programado será aberto (NULL = ainda não disponível)
CREATE TABLE IF NOT EXISTS jogos (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo      TEXT NOT NULL UNIQUE,
  descricao   TEXT,
  regras      TEXT,
  dificuldade TEXT NOT NULL CHECK (dificuldade IN ('Fácil', 'Médio', 'Difícil')),
  componente  TEXT CHECK (componente IN ('velha', 'memoria', 'sinuca', 'sudoku', 'damas')),
  id_adm      INTEGER REFERENCES usuarios(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS partidas (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  jogo_id    INTEGER NOT NULL REFERENCES jogos(id) ON DELETE CASCADE,
  resultado  TEXT NOT NULL CHECK (resultado IN ('vitória', 'empate', 'derrota')),
  pontuacao  INTEGER NOT NULL,
  data       TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS avaliacoes (
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  jogo_id    INTEGER NOT NULL REFERENCES jogos(id) ON DELETE CASCADE,
  nota       INTEGER NOT NULL CHECK (nota BETWEEN 1 AND 5),
  data       TEXT NOT NULL DEFAULT (date('now', 'localtime')),
  PRIMARY KEY (usuario_id, jogo_id)
);

CREATE TABLE IF NOT EXISTS comentarios (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  jogo_id    INTEGER NOT NULL REFERENCES jogos(id) ON DELETE CASCADE,
  texto      TEXT NOT NULL,
  data       TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
