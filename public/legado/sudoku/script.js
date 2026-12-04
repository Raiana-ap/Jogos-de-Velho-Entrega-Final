(function () {
  function avisarPartida(resultado) {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ tipo: "partida-encerrada", resultado }, window.location.origin);
    }
  }

  const LEVELS = {
    facil: { clues: 46, label: "Fácil" },
    medio: { clues: 34, label: "Médio" },
    dificil: { clues: 24, label: "Difícil" },
  };

  const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  const boardEl = document.querySelector("#board");
  const timerEl = document.querySelector("#timer");
  const statusEl = document.querySelector("#status");
  const newGameBtn = document.querySelector("#new-game");
  const cells = Array.from({ length: 81 }, () => null);

  const state = {
    values: emptyGrid(),
    given: emptyGrid(),
    selected: null,
    difficulty: "facil",
    won: false,
    startedAt: 0,
    timerId: 0,
    run: 0,
  };

  function emptyGrid() {
    return Array.from({ length: 9 }, () => Array(9).fill(0));
  }

  function copyGrid(grid) {
    return grid.map((row) => row.slice());
  }

  function shuffle(items) {
    const list = items.slice();
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function boxIndex(row, col) {
    return Math.floor(row / 3) * 3 + Math.floor(col / 3);
  }

  function canPlace(grid, row, col, num) {
    for (let i = 0; i < 9; i += 1) {
      if (grid[row][i] === num || grid[i][col] === num) return false;
    }
    const br = Math.floor(row / 3) * 3;
    const bc = Math.floor(col / 3) * 3;
    for (let r = br; r < br + 3; r += 1) {
      for (let c = bc; c < bc + 3; c += 1) {
        if (grid[r][c] === num) return false;
      }
    }
    return true;
  }

  function fillBox(grid, startRow, startCol) {
    const nums = shuffle(DIGITS);
    let i = 0;
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        grid[startRow + r][startCol + c] = nums[i];
        i += 1;
      }
    }
  }

  function findEmpty(grid) {
    for (let r = 0; r < 9; r += 1) {
      for (let c = 0; c < 9; c += 1) {
        if (grid[r][c] === 0) return r * 9 + c;
      }
    }
    return -1;
  }

  function solveRandom(grid) {
    const pos = findEmpty(grid);
    if (pos < 0) return true;
    const row = (pos / 9) | 0;
    const col = pos % 9;
    for (const num of shuffle(DIGITS)) {
      if (!canPlace(grid, row, col, num)) continue;
      grid[row][col] = num;
      if (solveRandom(grid)) return true;
      grid[row][col] = 0;
    }
    return false;
  }

  function generateSolution() {
    const grid = emptyGrid();
    fillBox(grid, 0, 0);
    fillBox(grid, 3, 3);
    fillBox(grid, 6, 6);
    if (!solveRandom(grid)) return generateSolution();
    return grid;
  }

  function popcount(mask) {
    let n = mask;
    let count = 0;
    while (n) {
      n &= n - 1;
      count += 1;
    }
    return count;
  }

  function countSolutions(start, limit) {
    const grid = copyGrid(start);
    const rows = new Uint16Array(9);
    const cols = new Uint16Array(9);
    const boxes = new Uint16Array(9);
    const empties = [];

    for (let r = 0; r < 9; r += 1) {
      for (let c = 0; c < 9; c += 1) {
        const n = grid[r][c];
        if (n) {
          const bit = 1 << (n - 1);
          rows[r] |= bit;
          cols[c] |= bit;
          boxes[boxIndex(r, c)] |= bit;
        } else {
          empties.push(r * 9 + c);
        }
      }
    }

    let count = 0;
    function search() {
      if (count >= limit) return;
      let best = -1;
      let bestMask = 0;
      let bestBits = 10;
      for (const pos of empties) {
        const r = (pos / 9) | 0;
        const c = pos % 9;
        if (grid[r][c]) continue;
        const used = rows[r] | cols[c] | boxes[boxIndex(r, c)];
        const mask = ~used & 0x1ff;
        const bits = popcount(mask);
        if (bits === 0) return;
        if (bits < bestBits) {
          best = pos;
          bestMask = mask;
          bestBits = bits;
          if (bits === 1) break;
        }
      }
      if (best < 0) {
        count += 1;
        return;
      }
      const r = (best / 9) | 0;
      const c = best % 9;
      const b = boxIndex(r, c);
      let mask = bestMask;
      while (mask) {
        const bit = mask & -mask;
        mask ^= bit;
        const n = Math.log2(bit) + 1;
        grid[r][c] = n;
        rows[r] |= bit;
        cols[c] |= bit;
        boxes[b] |= bit;
        search();
        rows[r] ^= bit;
        cols[c] ^= bit;
        boxes[b] ^= bit;
        grid[r][c] = 0;
        if (count >= limit) return;
      }
    }
    search();
    return count;
  }

  function carve(solution, clues) {
    const puzzle = copyGrid(solution);
    const order = shuffle([...Array(81).keys()]);
    let filled = 81;
    const started = Date.now();
    for (const pos of order) {
      if (filled <= clues) break;
      if (Date.now() - started > 900) break;
      const r = (pos / 9) | 0;
      const c = pos % 9;
      const saved = puzzle[r][c];
      puzzle[r][c] = 0;
      if (countSolutions(puzzle, 2) !== 1) {
        puzzle[r][c] = saved;
      } else {
        filled -= 1;
      }
    }
    return puzzle;
  }

  function generatePuzzle(clues) {
    const solution = generateSolution();
    return { puzzle: carve(solution, clues), solution };
  }

  function conflictsAt(values, row, col, num) {
    if (!num) return false;
    for (let i = 0; i < 9; i += 1) {
      if (i !== col && values[row][i] === num) return true;
      if (i !== row && values[i][col] === num) return true;
    }
    const br = Math.floor(row / 3) * 3;
    const bc = Math.floor(col / 3) * 3;
    for (let r = br; r < br + 3; r += 1) {
      for (let c = bc; c < bc + 3; c += 1) {
        if ((r !== row || c !== col) && values[r][c] === num) return true;
      }
    }
    return false;
  }

  function formatTime(ms) {
    const total = Math.floor(ms / 1000);
    const m = String(Math.floor(total / 60)).padStart(2, "0");
    const s = String(total % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function paintTimer() {
    const elapsed = state.startedAt ? Date.now() - state.startedAt : 0;
    timerEl.textContent = formatTime(elapsed);
    timerEl.setAttribute("datetime", `PT${Math.floor(elapsed / 1000)}S`);
  }

  function startTimer() {
    stopTimer();
    state.startedAt = Date.now();
    paintTimer();
    state.timerId = window.setInterval(paintTimer, 250);
  }

  function stopTimer() {
    if (state.timerId) {
      window.clearInterval(state.timerId);
      state.timerId = 0;
    }
  }

  function cellAt(row, col) {
    return cells[row * 9 + col];
  }

  function emptyCount() {
    return state.values.flat().filter((n) => n === 0).length;
  }

  function hasConflicts() {
    for (let r = 0; r < 9; r += 1) {
      for (let c = 0; c < 9; c += 1) {
        const n = state.values[r][c];
        if (n && !state.given[r][c] && conflictsAt(state.values, r, c, n)) {
          return true;
        }
      }
    }
    return false;
  }

  function setStatus(text, win) {
    statusEl.textContent = text;
    statusEl.classList.toggle("is-win", Boolean(win));
  }

  function paint() {
    const sel = state.selected;
    const selectedValue = sel ? state.values[sel.row][sel.col] : 0;
    for (let r = 0; r < 9; r += 1) {
      for (let c = 0; c < 9; c += 1) {
        const cell = cellAt(r, c);
        const value = state.values[r][c];
        const given = Boolean(state.given[r][c]);
        const selected = Boolean(sel && sel.row === r && sel.col === c);
        const same = Boolean(selectedValue && value === selectedValue);
        const error = Boolean(value && !given && conflictsAt(state.values, r, c, value));
        cell.textContent = value ? String(value) : "";
        cell.classList.toggle("given", given);
        cell.classList.toggle("pencil", Boolean(value) && !given && !error && !state.won);
        cell.classList.toggle("selected", selected && !state.won);
        cell.classList.toggle("same", same && !selected && !state.won);
        cell.classList.toggle("error", error && !state.won);
        cell.classList.toggle("won", state.won);
        cell.setAttribute("aria-readonly", given ? "true" : "false");
        cell.setAttribute(
          "aria-label",
          `Linha ${r + 1}, coluna ${c + 1}${value ? `, ${value}` : ", vazia"}${
            error ? ", conflito" : ""
          }${given ? ", fixa" : ""}`,
        );
      }
    }
  }

  function checkWin() {
    if (emptyCount() !== 0 || hasConflicts()) return false;
    state.won = true;
    stopTimer();
    paint();
    setStatus(`Grade completa em ${timerEl.textContent}.`, true);
    avisarPartida("vitória");
    return true;
  }

  function playHint() {
    const left = emptyCount();
    setStatus(
      left === 81
        ? "Clique numa célula vazia e digite de 1 a 9."
        : `${left} ${left === 1 ? "célula vazia" : "células vazias"}. Clique e digite de 1 a 9.`,
    );
  }

  function selectCell(row, col, focus) {
    state.selected = { row, col };
    paint();
    if (focus) cellAt(row, col).focus();
  }

  function setSelectedValue(num) {
    if (state.won || !state.selected) return;
    const { row, col } = state.selected;
    if (state.given[row][col]) return;
    state.values[row][col] = num;
    paint();
    if (checkWin()) return;
    if (num && conflictsAt(state.values, row, col, num)) {
      setStatus("Esse número já está na linha, na coluna ou no bloco.");
      return;
    }
    playHint();
  }

  function moveSelection(dRow, dCol) {
    const sel = state.selected || { row: 0, col: 0 };
    const row = (sel.row + dRow + 9) % 9;
    const col = (sel.col + dCol + 9) % 9;
    selectCell(row, col, true);
  }

  function onCellKey(event) {
    if (event.key >= "1" && event.key <= "9") {
      event.preventDefault();
      setSelectedValue(Number(event.key));
      return;
    }
    if (event.key === "Backspace" || event.key === "Delete" || event.key === "0" || event.key === " ") {
      event.preventDefault();
      setSelectedValue(0);
      return;
    }
    const arrows = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    if (arrows[event.key]) {
      event.preventDefault();
      moveSelection(arrows[event.key][0], arrows[event.key][1]);
    }
  }

  function buildBoard() {
    boardEl.replaceChildren();
    for (let br = 0; br < 3; br += 1) {
      for (let bc = 0; bc < 3; bc += 1) {
        const block = document.createElement("div");
        block.className = "block";
        block.setAttribute("role", "rowgroup");
        const alt = (br + bc) % 2 === 1;
        for (let r = 0; r < 3; r += 1) {
          for (let c = 0; c < 3; c += 1) {
            const row = br * 3 + r;
            const col = bc * 3 + c;
            const cell = document.createElement("button");
            cell.type = "button";
            cell.className = alt ? "cell alt" : "cell";
            cell.setAttribute("role", "gridcell");
            cell.addEventListener("click", () => selectCell(row, col, true));
            cell.addEventListener("keydown", onCellKey);
            cells[row * 9 + col] = cell;
            block.append(cell);
          }
        }
        boardEl.append(block);
      }
    }
  }

  function applyPuzzle(puzzle) {
    state.values = copyGrid(puzzle);
    state.given = emptyGrid();
    state.selected = null;
    state.won = false;
    for (let r = 0; r < 9; r += 1) {
      for (let c = 0; c < 9; c += 1) {
        state.given[r][c] = puzzle[r][c] ? 1 : 0;
      }
    }
  }

  function setDifficulty(level) {
    if (!LEVELS[level]) return;
    state.difficulty = level;
    document.querySelectorAll(".level").forEach((button) => {
      const on = button.dataset.level === level;
      button.classList.toggle("is-on", on);
      button.setAttribute("aria-checked", on ? "true" : "false");
    });
  }

  async function newGame() {
    const run = ++state.run;
    state.won = false;
    stopTimer();
    state.startedAt = 0;
    paintTimer();
    boardEl.setAttribute("aria-busy", "true");
    setStatus("Montando a grade…");
    newGameBtn.disabled = true;
    await new Promise((resolve) => window.setTimeout(resolve, 20));
    const { puzzle } = generatePuzzle(LEVELS[state.difficulty].clues);
    if (run !== state.run) return;
    applyPuzzle(puzzle);
    paint();
    boardEl.removeAttribute("aria-busy");
    newGameBtn.disabled = false;
    startTimer();
    playHint();
  }

  function bind() {
    newGameBtn.addEventListener("click", () => newGame());
    document.querySelectorAll(".level").forEach((button) => {
      button.addEventListener("click", () => {
        setDifficulty(button.dataset.level);
        newGame();
      });
    });
    document.querySelectorAll(".pad [data-num]").forEach((button) => {
      button.addEventListener("click", () => {
        if (!state.selected) {
          setStatus("Escolha uma célula vazia antes de marcar o número.");
          return;
        }
        setSelectedValue(Number(button.dataset.num));
      });
    });
  }

  buildBoard();
  bind();
  newGame();
})();
