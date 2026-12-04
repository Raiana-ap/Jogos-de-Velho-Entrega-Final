(function () {
  function avisarPartida(resultado) {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ tipo: "partida-encerrada", resultado }, window.location.origin);
    }
  }

  const SIZE = 8;
  const LIGHT = "#e8d5b5";
  const DARK = "#6b3a1f";
  const ALL_DIRS = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];

  const canvas = document.querySelector("#board");
  const ctx = canvas.getContext("2d");
  const turnEl = document.querySelector("#turn");
  const hintEl = document.querySelector("#hint");
  const restartBtn = document.querySelector("#restart");
  const seat1 = document.querySelector("#seat-1");
  const seat2 = document.querySelector("#seat-2");
  const count1 = document.querySelector("#count-1");
  const count2 = document.querySelector("#count-2");

  const state = {
    board: [],
    turn: 1,
    selected: null,
    chain: null,
    over: false,
    hover: null,
  };

  function inBounds(row, col) {
    return row >= 0 && row < SIZE && col >= 0 && col < SIZE;
  }

  function playable(row, col) {
    return inBounds(row, col) && (row + col) % 2 === 1;
  }

  function clonePiece(piece) {
    return piece ? { player: piece.player, king: piece.king } : null;
  }

  function cloneBoard(board) {
    return board.map((row) => row.map(clonePiece));
  }

  function emptyBoard() {
    return Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  }

  function startingBoard() {
    const board = emptyBoard();
    for (let row = 0; row < SIZE; row += 1) {
      for (let col = 0; col < SIZE; col += 1) {
        if (!playable(row, col)) continue;
        if (row <= 2) board[row][col] = { player: 2, king: false };
        if (row >= 5) board[row][col] = { player: 1, king: false };
      }
    }
    return board;
  }

  function moveDirs(piece) {
    if (piece.king) return ALL_DIRS;
    return piece.player === 1
      ? [
          [-1, -1],
          [-1, 1],
        ]
      : [
          [1, -1],
          [1, 1],
        ];
  }

  function capturesFrom(board, row, col, piece) {
    const jumps = [];
    for (const [dRow, dCol] of ALL_DIRS) {
      const midRow = row + dRow;
      const midCol = col + dCol;
      const landRow = row + 2 * dRow;
      const landCol = col + 2 * dCol;
      if (!playable(landRow, landCol)) continue;
      const mid = board[midRow]?.[midCol];
      if (!mid || mid.player === piece.player) continue;
      if (board[landRow][landCol]) continue;
      jumps.push({
        from: { r: row, c: col },
        to: { r: landRow, c: landCol },
        captured: { r: midRow, c: midCol },
      });
    }
    return jumps;
  }

  function stepsFrom(board, row, col, piece) {
    const steps = [];
    for (const [dRow, dCol] of moveDirs(piece)) {
      const nextRow = row + dRow;
      const nextCol = col + dCol;
      if (!playable(nextRow, nextCol)) continue;
      if (board[nextRow][nextCol]) continue;
      steps.push({
        from: { r: row, c: col },
        to: { r: nextRow, c: nextCol },
        captured: null,
      });
    }
    return steps;
  }

  function allCaptures(board, player) {
    const list = [];
    for (let row = 0; row < SIZE; row += 1) {
      for (let col = 0; col < SIZE; col += 1) {
        const piece = board[row][col];
        if (!piece || piece.player !== player) continue;
        list.push(...capturesFrom(board, row, col, piece));
      }
    }
    return list;
  }

  function allMoves(board, player) {
    const captures = allCaptures(board, player);
    if (captures.length) return captures;
    const steps = [];
    for (let row = 0; row < SIZE; row += 1) {
      for (let col = 0; col < SIZE; col += 1) {
        const piece = board[row][col];
        if (!piece || piece.player !== player) continue;
        steps.push(...stepsFrom(board, row, col, piece));
      }
    }
    return steps;
  }

  function countPieces(board, player) {
    let n = 0;
    for (const row of board) {
      for (const cell of row) {
        if (cell?.player === player) n += 1;
      }
    }
    return n;
  }

  function lastRow(player) {
    return player === 1 ? 0 : 7;
  }

  function applyMove(board, move) {
    const next = cloneBoard(board);
    const piece = clonePiece(next[move.from.r][move.from.c]);
    next[move.from.r][move.from.c] = null;
    if (move.captured) next[move.captured.r][move.captured.c] = null;
    if (!piece.king && move.to.r === lastRow(piece.player)) piece.king = true;
    next[move.to.r][move.to.c] = piece;
    return { board: next, piece };
  }

  function legalForSelection(board, turn, selected, chain) {
    if (chain) {
      const piece = board[chain.r][chain.c];
      return capturesFrom(board, chain.r, chain.c, piece);
    }
    const forced = allCaptures(board, turn);
    if (!selected) return [];
    const piece = board[selected.r][selected.c];
    if (!piece || piece.player !== turn) return [];
    if (forced.length) return capturesFrom(board, selected.r, selected.c, piece);
    return stepsFrom(board, selected.r, selected.c, piece);
  }

  function sameSquare(a, b) {
    return a && b && a.r === b.r && a.c === b.c;
  }

  function findMove(moves, row, col) {
    return moves.find((move) => move.to.r === row && move.to.c === col);
  }

  function resetGame() {
    state.board = startingBoard();
    state.turn = 1;
    state.selected = null;
    state.chain = null;
    state.over = false;
    state.hover = null;
    sync();
    draw();
  }

  function setHint(text, win) {
    hintEl.textContent = text;
    hintEl.classList.toggle("is-win", Boolean(win));
  }

  function finishIfNeeded() {
    if (state.over) return true;
    const winner = state.turn === 1 ? 2 : 1;
    if (countPieces(state.board, state.turn) === 0) {
      state.over = true;
      turnEl.textContent = `Jogador ${winner} venceu`;
      setHint(`Jogador ${winner} comeu todas as peças.`, true);
      avisarPartida(winner === 1 ? "vitória" : "derrota");
      return true;
    }
    if (allMoves(state.board, state.turn).length === 0) {
      state.over = true;
      turnEl.textContent = `Jogador ${winner} venceu`;
      setHint(`Jogador ${state.turn} não tem jogadas.`, true);
      avisarPartida(winner === 1 ? "vitória" : "derrota");
      return true;
    }
    return false;
  }

  function describeTurn() {
    const forced = allCaptures(state.board, state.turn).length > 0;
    turnEl.textContent = `Vez do Jogador ${state.turn}`;
    if (state.chain) {
      setHint("Continue a sequência: ainda há peça para comer.");
      return;
    }
    if (forced) {
      setHint("Captura obrigatória: coma a peça adversária.");
      return;
    }
    setHint(
      state.turn === 1
        ? "Clique numa peça branca e depois na casa de destino."
        : "Clique numa peça preta e depois na casa de destino.",
    );
  }

  function sync() {
    count1.textContent = String(countPieces(state.board, 1));
    count2.textContent = String(countPieces(state.board, 2));
    seat1.classList.toggle("is-turn", !state.over && state.turn === 1);
    seat2.classList.toggle("is-turn", !state.over && state.turn === 2);
    if (!state.over) describeTurn();
  }

  function play(move) {
    const result = applyMove(state.board, move);
    state.board = result.board;
    state.selected = { r: move.to.r, c: move.to.c };
    if (move.captured) {
      const more = capturesFrom(state.board, move.to.r, move.to.c, result.piece);
      if (more.length) {
        state.chain = { r: move.to.r, c: move.to.c };
        sync();
        draw();
        return;
      }
    }
    state.chain = null;
    state.selected = null;
    state.turn = state.turn === 1 ? 2 : 1;
    sync();
    finishIfNeeded();
    draw();
  }

  function clickSquare(row, col) {
    if (state.over || !playable(row, col)) return;
    const legal = legalForSelection(state.board, state.turn, state.selected, state.chain);
    const dest = findMove(legal, row, col);
    if (dest) {
      play(dest);
      return;
    }
    if (state.chain) return;
    const piece = state.board[row][col];
    if (piece && piece.player === state.turn) {
      const forced = allCaptures(state.board, state.turn);
      if (forced.length && !capturesFrom(state.board, row, col, piece).length) {
        setHint("Você precisa capturar com outra peça.");
        state.selected = null;
        draw();
        return;
      }
      state.selected = { r: row, c: col };
      draw();
      return;
    }
    state.selected = null;
    draw();
  }

  function squareFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    const col = Math.floor((event.clientX - rect.left) / (rect.width / SIZE));
    const row = Math.floor((event.clientY - rect.top) / (rect.height / SIZE));
    if (!inBounds(row, col)) return null;
    return { r: row, c: col };
  }

  function resize() {
    const wrap = canvas.parentElement;
    const css = Math.max(120, Math.floor(wrap.clientWidth));
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(css * dpr);
    canvas.height = Math.floor(css * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function centerOf(row, col, size) {
    return { x: col * size + size / 2, y: row * size + size / 2 };
  }

  function drawCrown(x, y, radius) {
    ctx.save();
    ctx.strokeStyle = "#e0b56a";
    ctx.lineWidth = Math.max(2.5, radius * 0.12);
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = "#e0b56a";
    ctx.fill();
    ctx.restore();
  }

  function drawPiece(x, y, radius, piece, glow) {
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
    ctx.shadowBlur = radius * 0.25;
    ctx.shadowOffsetY = radius * 0.12;
    const gradient = ctx.createRadialGradient(
      x - radius * 0.35,
      y - radius * 0.4,
      radius * 0.1,
      x,
      y,
      radius,
    );
    if (piece.player === 1) {
      gradient.addColorStop(0, "#fff8ee");
      gradient.addColorStop(0.55, "#e6d3b4");
      gradient.addColorStop(1, "#b08958");
    } else {
      gradient.addColorStop(0, "#5c3b28");
      gradient.addColorStop(0.5, "#23150f");
      gradient.addColorStop(1, "#090706");
    }
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.lineWidth = Math.max(2, radius * 0.08);
    ctx.strokeStyle = piece.player === 1 ? "#8c6a32" : "#c4894a";
    ctx.stroke();
    if (glow) {
      ctx.lineWidth = Math.max(3, radius * 0.14);
      ctx.strokeStyle = "#e0b56a";
      ctx.stroke();
    }
    if (piece.king) drawCrown(x, y, radius);
    ctx.restore();
  }

  function draw() {
    const css = canvas.getBoundingClientRect().width;
    const size = css / SIZE;
    ctx.clearRect(0, 0, css, css);
    const forced = state.over ? [] : allCaptures(state.board, state.turn);
    const forcedCells = new Set(forced.map((move) => `${move.from.r},${move.from.c}`));
    const legal = state.over
      ? []
      : legalForSelection(state.board, state.turn, state.selected, state.chain);

    for (let row = 0; row < SIZE; row += 1) {
      for (let col = 0; col < SIZE; col += 1) {
        ctx.fillStyle = (row + col) % 2 === 0 ? LIGHT : DARK;
        ctx.fillRect(col * size, row * size, size + 0.5, size + 0.5);
      }
    }

    for (const move of legal) {
      const { x, y } = centerOf(move.to.r, move.to.c, size);
      ctx.beginPath();
      ctx.arc(x, y, move.captured ? size * 0.2 : size * 0.16, 0, Math.PI * 2);
      ctx.fillStyle = move.captured ? "#e0b56a" : "#f4efe6";
      ctx.fill();
      ctx.lineWidth = Math.max(2, size * 0.03);
      ctx.strokeStyle = "#1c140b";
      ctx.stroke();
    }

    for (let row = 0; row < SIZE; row += 1) {
      for (let col = 0; col < SIZE; col += 1) {
        const piece = state.board[row][col];
        if (!piece) continue;
        const { x, y } = centerOf(row, col, size);
        const selected = sameSquare(state.selected, { r: row, c: col }) || sameSquare(state.chain, { r: row, c: col });
        const must = forcedCells.has(`${row},${col}`);
        drawPiece(x, y, size * 0.36, piece, selected || must);
      }
    }

    if (state.hover && playable(state.hover.r, state.hover.c)) {
      ctx.strokeStyle = "rgba(224, 181, 106, 0.45)";
      ctx.lineWidth = 2;
      ctx.strokeRect(
        state.hover.c * size + 2,
        state.hover.r * size + 2,
        size - 4,
        size - 4,
      );
    }
  }

  canvas.addEventListener("pointerdown", (event) => {
    const square = squareFromEvent(event);
    if (!square) return;
    clickSquare(square.r, square.c);
  });

  canvas.addEventListener("pointermove", (event) => {
    const square = squareFromEvent(event);
    const next = square && playable(square.r, square.c) ? square : null;
    if (sameSquare(state.hover, next) || (!state.hover && !next)) return;
    state.hover = next;
    draw();
  });

  canvas.addEventListener("pointerleave", () => {
    state.hover = null;
    draw();
  });

  restartBtn.addEventListener("click", resetGame);
  window.addEventListener("resize", resize);

  window.__damas = {
    reset: resetGame,
    click: clickSquare,
    snapshot() {
      return {
        turn: state.turn,
        over: state.over,
        chain: state.chain,
        selected: state.selected,
        board: state.board.map((row) =>
          row.map((cell) => (cell ? (cell.player === 1 ? (cell.king ? 2 : 1) : cell.king ? 4 : 3) : 0)),
        ),
        hint: hintEl.textContent,
        turnText: turnEl.textContent,
      };
    },
    load(grid, turn) {
      const board = emptyBoard();
      for (let r = 0; r < SIZE; r += 1) {
        for (let c = 0; c < SIZE; c += 1) {
          const n = grid[r][c];
          if (n === 1) board[r][c] = { player: 1, king: false };
          if (n === 2) board[r][c] = { player: 1, king: true };
          if (n === 3) board[r][c] = { player: 2, king: false };
          if (n === 4) board[r][c] = { player: 2, king: true };
        }
      }
      state.board = board;
      state.turn = turn || 1;
      state.selected = null;
      state.chain = null;
      state.over = false;
      sync();
      finishIfNeeded();
      draw();
    },
  };

  resetGame();
  resize();
})();
