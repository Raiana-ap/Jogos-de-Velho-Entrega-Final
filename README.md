# Jogos de velho

Coletânea de passatempos clássicos feita com Next.js e SQLite para a disciplina de Programação 4. O visual das mesas (feltro, grade e damas) é o do salão antigo; o sistema agora tem contas, partidas, nota de 1 a 5 estrelas, comentários e administração.

Jogos disponíveis:

- **Sinuca** 8-ball (dois jogadores no mesmo computador)
- **Sudoku** 9×9 com Fácil, Médio e Difícil
- **Damas** 8×8 com captura obrigatória
- **Jogo da Velha** contra o computador
- **Jogo da Memória**
- **Dominó** cadastrado como “em breve”

# Feito por
Raiana Arbusti Paludo
Pedro Hentrique Moreira

## Como rodar

1. Instale o Node.js 20.9 ou mais novo
2. `npm install`
3. Copie `.env.example` para `.env`
4. `npm run dev` (acesse http://localhost:3000)

Na primeira execução o sistema cria o banco em `data/` com as contas de exemplo e os jogos. Para zerar e popular de novo:

```bash
npm run db:seed
```

Para a versão otimizada na sua máquina:

```bash
npm run lint
npm run build
npm start
```

O arquivo `.env` e a pasta `data/` não vão para o Git. O `.env.example` vai.

## Contas de teste

- Administradora: `raiana@jogosdevelho.com` / `admin123`
- Jogadora: `cida@exemplo.com` / `cida123`
- Jogador: `pedro@exemplo.com` / `pedro123`

Na sinuca e nas damas, quem está logado joga como **Jogador 1**. Vitória do Jogador 2 entra como derrota na conta.

## Rotas da API

Todas exigem cookie de sessão, salvo o cadastro (que já entra depois de criar a conta).

| Método | Caminho | Quem | O que faz |
| --- | --- | --- | --- |
| POST | `/api/auth/cadastro` | visitante | cria conta e inicia sessão |
| POST | `/api/auth/login` | visitante | inicia sessão |
| POST | `/api/auth/logout` | logado | encerra sessão |
| GET | `/api/jogos` | logado | lista jogos com média de notas |
| POST | `/api/jogos` | admin | cadastra jogo |
| GET | `/api/jogos/:id` | logado | detalhe do jogo |
| DELETE | `/api/jogos/:id` | admin | remove jogo, partidas, notas e comentários |
| PUT | `/api/jogos/:id/avaliacao` | logado | cria ou troca a nota (1 a 5) |
| GET/POST | `/api/jogos/:id/comentarios` | logado | lista ou publica comentário |
| DELETE | `/api/comentarios/:id` | autor ou admin | apaga comentário |
| GET/POST | `/api/partidas` | logado | lista as suas / registra partida |
| GET/PUT | `/api/perfil` | logado | lê ou atualiza o próprio perfil |

Coleção do Postman: `docs/jogos-de-velho.postman_collection.json`.

## Estrutura

- `app/` páginas e Route Handlers
- `components/` formulários, jogos e menu
- `lib/` banco, autenticação, validação e serviços
- `db/schema.sql` tabelas
- `scripts/seed.js` dados de exemplo
- `public/legado/` Sinuca, Sudoku e Damas no CSS/JS originais

## Problemas comuns

- **better-sqlite3 / node-gyp:** use Node LTS e rode `npm install` de novo.
- **Port 3000 is in use:** feche o outro `npm run dev` ou use a porta que o Next indicar.
- **Quero zerar o banco:** rode `npm run db:seed` de novo (ou apague a pasta `data/`).
