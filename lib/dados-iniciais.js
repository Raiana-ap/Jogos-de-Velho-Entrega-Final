import bcrypt from "bcryptjs";

const USUARIOS = [
  {
    nome: "Raiana (admin)",
    email: "raiana@jogosdevelho.com",
    senha: "admin123",
    data_nascimento: null,
    tipo: "admin",
  },
  {
    nome: "Vó Cida",
    email: "cida@exemplo.com",
    senha: "cida123",
    data_nascimento: "1950-03-12",
    tipo: "comum",
  },
  {
    nome: "Seu Pedro",
    email: "pedro@exemplo.com",
    senha: "pedro123",
    data_nascimento: "1948-08-30",
    tipo: "comum",
  },
];

const JOGOS = [
  {
    titulo: "Sinuca",
    descricao: "Mesa 8-ball com taco, física e dois jogadores no mesmo computador.",
    regras: "Arraste a bola branca para trás para mirar. Lisas e listradas; a bola 8 só no final.",
    dificuldade: "Médio",
    componente: "sinuca",
  },
  {
    titulo: "Sudoku",
    descricao: "Grade 9×9 gerada na hora, com três níveis e cronômetro.",
    regras: "Preencha as células vazias com 1 a 9 sem repetir na linha, na coluna ou no bloco 3×3.",
    dificuldade: "Médio",
    componente: "sudoku",
  },
  {
    titulo: "Damas",
    descricao: "Tabuleiro 8×8 para dois jogadores, com captura obrigatória e damas.",
    regras: "Ande na diagonal. Captura é obrigatória. Na última fileira a peça vira dama.",
    dificuldade: "Médio",
    componente: "damas",
  },
  {
    titulo: "Jogo da Velha",
    descricao: "O clássico jogo de X e O contra o computador.",
    regras: "Você é o X. Marque três casas em linha (na horizontal, vertical ou diagonal) antes do computador.",
    dificuldade: "Fácil",
    componente: "velha",
  },
  {
    titulo: "Jogo da Memória",
    descricao: "Encontre os pares de figuras.",
    regras:
      "Clique em duas cartas. Se forem iguais, elas ficam viradas. Encontre todos os pares com o menor número de jogadas.",
    dificuldade: "Médio",
    componente: "memoria",
  },
  {
    titulo: "Dominó",
    descricao: "Em breve!",
    regras: "Ligue as peças com o mesmo número.",
    dificuldade: "Médio",
    componente: null,
  },
];

function garantirUsuarios(db) {
  const buscar = db.prepare("SELECT id FROM usuarios WHERE email = ?");
  const inserir = db.prepare(
    "INSERT INTO usuarios (nome, email, senha_hash, data_nascimento, tipo) VALUES (?, ?, ?, ?, ?)",
  );
  const atualizar = db.prepare(
    "UPDATE usuarios SET nome = ?, senha_hash = ?, data_nascimento = ?, tipo = ? WHERE email = ?",
  );

  for (const usuario of USUARIOS) {
    const hash = bcrypt.hashSync(usuario.senha, 10);
    if (buscar.get(usuario.email)) {
      atualizar.run(usuario.nome, hash, usuario.data_nascimento, usuario.tipo, usuario.email);
    } else {
      inserir.run(usuario.nome, usuario.email, hash, usuario.data_nascimento, usuario.tipo);
    }
  }
}

function garantirJogos(db) {
  const total = db.prepare("SELECT COUNT(*) AS n FROM jogos").get().n;
  if (total > 0) return;

  const admin = db.prepare("SELECT id FROM usuarios WHERE email = ?").get("raiana@jogosdevelho.com");
  const inserir = db.prepare(
    "INSERT INTO jogos (titulo, descricao, regras, dificuldade, componente, id_adm) VALUES (?, ?, ?, ?, ?, ?)",
  );
  for (const jogo of JOGOS) {
    inserir.run(jogo.titulo, jogo.descricao, jogo.regras, jogo.dificuldade, jogo.componente, admin?.id ?? null);
  }
}

function garantirExemplos(db) {
  const cida = db.prepare("SELECT id FROM usuarios WHERE email = ?").get("cida@exemplo.com");
  const pedro = db.prepare("SELECT id FROM usuarios WHERE email = ?").get("pedro@exemplo.com");
  const velha = db.prepare("SELECT id FROM jogos WHERE titulo = ?").get("Jogo da Velha");
  const memoria = db.prepare("SELECT id FROM jogos WHERE titulo = ?").get("Jogo da Memória");
  const sinuca = db.prepare("SELECT id FROM jogos WHERE titulo = ?").get("Sinuca");
  if (!cida || !pedro || !velha || !memoria || !sinuca) return;
  if (db.prepare("SELECT COUNT(*) AS n FROM partidas").get().n > 0) return;

  const partida = db.prepare(
    "INSERT INTO partidas (usuario_id, jogo_id, resultado, pontuacao) VALUES (?, ?, ?, ?)",
  );
  partida.run(cida.id, velha.id, "vitória", 10);
  partida.run(cida.id, memoria.id, "vitória", 70);
  partida.run(pedro.id, velha.id, "empate", 5);

  const nota = db.prepare("INSERT INTO avaliacoes (usuario_id, jogo_id, nota) VALUES (?, ?, ?)");
  nota.run(cida.id, sinuca.id, 5);
  nota.run(pedro.id, sinuca.id, 4);
  nota.run(cida.id, velha.id, 5);
  nota.run(cida.id, memoria.id, 4);

  db.prepare("INSERT INTO comentarios (usuario_id, jogo_id, texto) VALUES (?, ?, ?)").run(
    cida.id,
    sinuca.id,
    "A mesa ficou bonita, joguei com meu neto!",
  );
}

export function popularBanco(db, { zerar = false } = {}) {
  if (zerar) {
    db.exec(`
      DELETE FROM comentarios;
      DELETE FROM avaliacoes;
      DELETE FROM partidas;
      DELETE FROM jogos;
      DELETE FROM sessoes;
      DELETE FROM usuarios;
      DELETE FROM sqlite_sequence;
    `);
  }
  garantirUsuarios(db);
  garantirJogos(db);
  garantirExemplos(db);
}
