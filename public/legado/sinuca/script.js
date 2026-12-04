(function () {
  function avisarPartida(resultado) {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ tipo: "partida-encerrada", resultado }, window.location.origin);
    }
  }

  const PLAY_W = 800;
  const PLAY_H = 400;
  const RAIL = 50;
  const R = 15.6;
  const TAU = Math.PI * 2;
  const MAX_PULL = 150;
  const MAX_SPEED = 1220;
  const FRICTION = 50;
  const STOP = 7;
  const REST = 0.955;
  const CUSHION = 0.72;
  const POCKET_R = 28;
  const POCKET_IN = 17.5;

  const COLORS = {
    1: "#e4b21a",
    2: "#1d4f9c",
    3: "#c62828",
    4: "#6a1b9a",
    5: "#ef6c00",
    6: "#1b7a3a",
    7: "#6b1228",
    8: "#14110e",
    9: "#e4b21a",
    10: "#1d4f9c",
    11: "#c62828",
    12: "#6a1b9a",
    13: "#ef6c00",
    14: "#1b7a3a",
    15: "#6b1228",
  };

  const canvas = document.querySelector("#table");
  const ctx = canvas.getContext("2d");
  const turnEl = document.querySelector("#turn");
  const hintEl = document.querySelector("#hint");
  const restartBtn = document.querySelector("#restart");
  const seat1 = document.querySelector("#seat-1");
  const seat2 = document.querySelector("#seat-2");
  const group1 = document.querySelector("#group-1");
  const group2 = document.querySelector("#group-2");
  const count1 = document.querySelector("#count-1");
  const count2 = document.querySelector("#count-2");

  const pockets = [
    { x: 0, y: 0 },
    { x: PLAY_W / 2, y: -4 },
    { x: PLAY_W, y: 0 },
    { x: 0, y: PLAY_H },
    { x: PLAY_W / 2, y: PLAY_H + 4 },
    { x: PLAY_W, y: PLAY_H },
  ];

  const state = {
    balls: [],
    turn: 1,
    groups: { 1: null, 2: null },
    moving: false,
    over: false,
    winner: null,
    aiming: false,
    pullX: 0,
    pullY: 0,
    firstHit: null,
    pocketedShot: [],
    cueIn: false,
    view: { scale: 1, padX: 0, padY: 0, dpr: 1 },
  };

  function shuffle(list) {
    const items = list.slice();
    for (let i = items.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  function kindOf(number) {
    if (number === 0) return "cue";
    if (number === 8) return "eight";
    return number < 8 ? "solid" : "stripe";
  }

  function makeBall(number, x, y) {
    return {
      number,
      kind: kindOf(number),
      x,
      y,
      vx: 0,
      vy: 0,
      r: R,
      pocketed: false,
    };
  }

  function rackSpots() {
    const apexX = PLAY_W * 0.7;
    const apexY = PLAY_H / 2;
    const gap = R * 2.08;
    const rowDx = gap * Math.sqrt(3) / 2;
    const spots = [];
    for (let row = 0; row < 5; row += 1) {
      const x = apexX + row * rowDx;
      const startY = apexY - (row * gap) / 2;
      for (let i = 0; i <= row; i += 1) {
        spots.push({ x, y: startY + i * gap });
      }
    }
    return spots;
  }

  function setupBalls() {
    const spots = rackSpots();
    const solids = shuffle([1, 2, 3, 4, 5, 6, 7]);
    const stripes = shuffle([9, 10, 11, 12, 13, 14, 15]);
    const rest = shuffle(solids.slice(1).concat(stripes.slice(1)));
    const order = Array(15).fill(0);
    order[4] = 8;
    order[10] = solids[0];
    order[14] = stripes[0];
    let k = 0;
    for (let i = 0; i < 15; i += 1) {
      if (order[i]) continue;
      order[i] = rest[k];
      k += 1;
    }
    const balls = [makeBall(0, PLAY_W * 0.24, PLAY_H / 2)];
    order.forEach((number, i) => {
      balls.push(makeBall(number, spots[i].x, spots[i].y));
    });
    return balls;
  }

  function liveBalls() {
    return state.balls.filter((ball) => !ball.pocketed);
  }

  function cueBall() {
    return state.balls.find((ball) => ball.number === 0);
  }

  function remaining(player) {
    const group = state.groups[player];
    if (!group) return 7;
    return state.balls.filter((ball) => !ball.pocketed && ball.kind === group).length;
  }

  function groupLabel(group) {
    if (group === "solid") return "Lisas";
    if (group === "stripe") return "Listradas";
    return "A definir";
  }

  function setHint(text, win) {
    hintEl.textContent = text;
    hintEl.classList.toggle("is-win", Boolean(win));
  }

  function sync() {
    const p1 = remaining(1);
    const p2 = remaining(2);
    count1.textContent = String(p1);
    count2.textContent = String(p2);
    group1.textContent = groupLabel(state.groups[1]);
    group2.textContent = groupLabel(state.groups[2]);
    seat1.classList.toggle("is-turn", !state.over && state.turn === 1);
    seat2.classList.toggle("is-turn", !state.over && state.turn === 2);
    if (state.over) {
      turnEl.textContent = `Jogador ${state.winner} venceu`;
      return;
    }
    turnEl.textContent = `Vez do Jogador ${state.turn}`;
  }

  function idleHint() {
    if (state.over) return;
    const group = state.groups[state.turn];
    if (!group) {
      setHint("Arraste a partir da bola branca. A primeira bola (lisa ou listrada) define o jogo.");
      return;
    }
    if (remaining(state.turn) === 0) {
      setHint("Todas as suas bolas já caíram. Afunde a bola 8.");
      return;
    }
    setHint(
      `Jogador ${state.turn} joga nas ${groupLabel(group).toLowerCase()}. Arraste a bola branca para tacá-la.`,
    );
  }

  function hypot(dx, dy) {
    return Math.sqrt(dx * dx + dy * dy);
  }

  function mix(hex, t) {
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    const m = (c) => Math.round(c + (255 - c) * t);
    return `rgb(${m(r)}, ${m(g)}, ${m(b)})`;
  }

  function speedOf(ball) {
    return hypot(ball.vx, ball.vy);
  }

  function anyMoving() {
    return liveBalls().some((ball) => speedOf(ball) > STOP);
  }

  function pocketOf(ball) {
    for (const pocket of pockets) {
      if (hypot(ball.x - pocket.x, ball.y - pocket.y) < POCKET_IN) return pocket;
    }
    return null;
  }

  function nearPocket(ball) {
    return pockets.some((pocket) => hypot(ball.x - pocket.x, ball.y - pocket.y) < POCKET_R * 1.15);
  }

  function swallow(ball) {
    ball.pocketed = true;
    ball.vx = 0;
    ball.vy = 0;
    if (ball.number === 0) state.cueIn = true;
    else state.pocketedShot.push(ball);
  }

  function placeCue() {
    const cue = cueBall();
    cue.pocketed = false;
    cue.vx = 0;
    cue.vy = 0;
    let x = PLAY_W * 0.24;
    let y = PLAY_H / 2;
    for (let i = 0; i < 24; i += 1) {
      cue.x = x;
      cue.y = y + ((i % 2 === 0 ? 1 : -1) * Math.floor(i / 2) * (R * 2.2));
      const hit = liveBalls().some(
        (other) => other !== cue && hypot(other.x - cue.x, other.y - cue.y) < R * 2.05,
      );
      if (!hit && cue.y > R && cue.y < PLAY_H - R) return;
    }
    cue.x = x;
    cue.y = PLAY_H / 2;
  }

  function respotEight() {
    const eight = state.balls.find((ball) => ball.number === 8);
    eight.pocketed = false;
    eight.vx = 0;
    eight.vy = 0;
    const spots = [{ x: PLAY_W * 0.7, y: PLAY_H / 2 }].concat(rackSpots());
    for (const spot of spots) {
      eight.x = spot.x;
      eight.y = spot.y;
      const hit = liveBalls().some(
        (other) => other !== eight && hypot(other.x - eight.x, other.y - eight.y) < R * 2.05,
      );
      if (!hit) return;
    }
  }

  function collideBalls(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = hypot(dx, dy) || 0.0001;
    const min = a.r + b.r;
    if (dist >= min) return;
    const nx = dx / dist;
    const ny = dy / dist;
    const overlap = min - dist;
    a.x -= nx * overlap * 0.5;
    a.y -= ny * overlap * 0.5;
    b.x += nx * overlap * 0.5;
    b.y += ny * overlap * 0.5;
    const rvx = b.vx - a.vx;
    const rvy = b.vy - a.vy;
    const velN = rvx * nx + rvy * ny;
    if (velN > 0) return;
    const j = -(1 + REST) * velN / 2;
    a.vx -= j * nx;
    a.vy -= j * ny;
    b.vx += j * nx;
    b.vy += j * ny;
    if (!state.firstHit) {
      if (a.number === 0) state.firstHit = b;
      else if (b.number === 0) state.firstHit = a;
    }
  }

  function collideCushion(ball) {
    if (nearPocket(ball)) return;
    if (ball.x < ball.r) {
      ball.x = ball.r;
      ball.vx = Math.abs(ball.vx) * CUSHION;
    } else if (ball.x > PLAY_W - ball.r) {
      ball.x = PLAY_W - ball.r;
      ball.vx = -Math.abs(ball.vx) * CUSHION;
    }
    if (ball.y < ball.r) {
      ball.y = ball.r;
      ball.vy = Math.abs(ball.vy) * CUSHION;
    } else if (ball.y > PLAY_H - ball.r) {
      ball.y = PLAY_H - ball.r;
      ball.vy = -Math.abs(ball.vy) * CUSHION;
    }
  }

  function step(dt) {
    const balls = liveBalls();
    for (const ball of balls) {
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      const spd = speedOf(ball);
      if (spd > 0) {
        const next = Math.max(0, spd - FRICTION * dt);
        if (next < STOP) {
          ball.vx = 0;
          ball.vy = 0;
        } else {
          ball.vx *= next / spd;
          ball.vy *= next / spd;
        }
      }
      for (const pocket of pockets) {
        const d = hypot(ball.x - pocket.x, ball.y - pocket.y);
        if (d < POCKET_R) {
          ball.vx += (pocket.x - ball.x) * 14 * dt;
          ball.vy += (pocket.y - ball.y) * 14 * dt;
        }
      }
    }
    for (const ball of balls) {
      if (pocketOf(ball)) swallow(ball);
      else if (nearPocket(ball) && (ball.x < -R || ball.x > PLAY_W + R || ball.y < -R || ball.y > PLAY_H + R)) {
        swallow(ball);
      } else collideCushion(ball);
    }
    const still = liveBalls();
    for (let i = 0; i < still.length; i += 1) {
      for (let j = i + 1; j < still.length; j += 1) {
        collideBalls(still[i], still[j]);
      }
    }
  }

  function assignGroups(kind) {
    if (state.groups[1] || kind === "eight" || kind === "cue") return;
    state.groups[state.turn] = kind;
    state.groups[state.turn === 1 ? 2 : 1] = kind === "solid" ? "stripe" : "solid";
  }

  function endGame(winner, text) {
    state.over = true;
    state.winner = winner;
    state.moving = false;
    turnEl.textContent = `Jogador ${winner} venceu`;
    setHint(text, true);
    sync();
    avisarPartida(winner === 1 ? "vitória" : "derrota");
  }

  function clearShot() {
    state.pocketedShot = [];
    state.cueIn = false;
    state.firstHit = null;
  }

  function resolveShot() {
    const player = state.turn;
    const other = player === 1 ? 2 : 1;
    const pocketed = state.pocketedShot.slice();
    const cueIn = state.cueIn;
    const first = state.firstHit;
    const eightIn = pocketed.some((ball) => ball.kind === "eight");
    const objects = pocketed.filter((ball) => ball.kind !== "eight");
    const ownGroup = state.groups[player];
    const hadOwnAtStart = !ownGroup
      ? true
      : state.balls.some((ball) => ball.kind === ownGroup && (!ball.pocketed || pocketed.includes(ball)));

    if (cueIn) placeCue();

    if (eightIn) {
      if (!ownGroup) {
        respotEight();
        state.turn = other;
        clearShot();
        setHint("A bola 8 não vale no início. Falta — vez do adversário.");
        sync();
        return;
      }
      if (hadOwnAtStart || cueIn) {
        endGame(
          other,
          cueIn ? "Falta na bola 8: a branca também caiu." : "A bola 8 caiu cedo demais.",
        );
        return;
      }
      endGame(player, "Bola 8 na caçapa. Fim de jogo.");
      return;
    }

    let foul = cueIn || !first;
    if (first && ownGroup) {
      const needEight = remaining(player) === 0;
      if (needEight && first.kind !== "eight") foul = true;
      if (!needEight && first.kind !== ownGroup) foul = true;
    }

    if (!ownGroup) {
      const firstObj = objects.find((ball) => ball.kind === "solid" || ball.kind === "stripe");
      if (firstObj) assignGroups(firstObj.kind);
    }

    const ownNow = state.groups[player];
    const pocketedOwn = ownNow
      ? objects.some((ball) => ball.kind === ownNow)
      : objects.some((ball) => ball.kind === "solid" || ball.kind === "stripe");

    if (foul) {
      state.turn = other;
      setHint(cueIn ? "Falta: a bola branca caiu." : "Falta: a primeira bola tocada não era a certa.");
    } else if (pocketedOwn) {
      setHint("Boa tacada — jogue de novo.");
    } else {
      state.turn = other;
      idleHint();
    }

    clearShot();
    sync();
  }

  function shoot(nx, ny, power) {
    if (state.moving || state.over) return;
    const cue = cueBall();
    if (cue.pocketed) placeCue();
    const p = Math.max(0.08, Math.min(1, power));
    cue.vx = nx * p * MAX_SPEED;
    cue.vy = ny * p * MAX_SPEED;
    state.moving = true;
    state.aiming = false;
    state.firstHit = null;
    state.pocketedShot = [];
    state.cueIn = false;
    setHint("Bolas em movimento…");
  }

  function updateView() {
    const cssW = canvas.getBoundingClientRect().width;
    const cssH = canvas.getBoundingClientRect().height;
    const innerW = PLAY_W + RAIL * 2;
    const innerH = PLAY_H + RAIL * 2;
    const scale = Math.min(cssW / innerW, cssH / innerH);
    state.view.scale = scale;
    state.view.padX = (cssW - innerW * scale) / 2;
    state.view.padY = (cssH - innerH * scale) / 2;
  }

  function toPlay(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    return {
      x: (x - state.view.padX) / state.view.scale - RAIL,
      y: (y - state.view.padY) / state.view.scale - RAIL,
    };
  }

  function drawTable() {
    const innerW = PLAY_W + RAIL * 2;
    const innerH = PLAY_H + RAIL * 2;
    ctx.save();
    ctx.translate(state.view.padX, state.view.padY);
    ctx.scale(state.view.scale, state.view.scale);

    const wood = ctx.createLinearGradient(0, 0, innerW, innerH);
    wood.addColorStop(0, "#8a4e24");
    wood.addColorStop(0.5, "#5c3014");
    wood.addColorStop(1, "#3b1b0c");
    roundRect(ctx, 0, 0, innerW, innerH, 22);
    ctx.fillStyle = wood;
    ctx.fill();

    ctx.translate(RAIL, RAIL);
    const felt = ctx.createRadialGradient(PLAY_W * 0.45, PLAY_H * 0.4, 40, PLAY_W / 2, PLAY_H / 2, PLAY_W * 0.72);
    felt.addColorStop(0, "#1c9553");
    felt.addColorStop(1, "#0b5a32");
    ctx.fillStyle = felt;
    ctx.fillRect(-6, -6, PLAY_W + 12, PLAY_H + 12);

    ctx.strokeStyle = "rgba(6, 40, 22, 0.45)";
    ctx.lineWidth = 4;
    ctx.strokeRect(0.5, 0.5, PLAY_W - 1, PLAY_H - 1);

    ctx.fillStyle = "rgba(244, 239, 230, 0.18)";
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.arc(PLAY_W * (0.15 + i * 0.12), -RAIL * 0.45, 3.2, 0, TAU);
      ctx.arc(PLAY_W * (0.15 + i * 0.12), PLAY_H + RAIL * 0.45, 3.2, 0, TAU);
      ctx.fill();
    }

    for (const pocket of pockets) {
      ctx.beginPath();
      ctx.arc(pocket.x, pocket.y, POCKET_R + 3, 0, TAU);
      ctx.fillStyle = "#070807";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#c4894a";
      ctx.stroke();
    }

    ctx.restore();
  }

  function roundRect(context, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + w, y, x + w, y + h, radius);
    context.arcTo(x + w, y + h, x, y + h, radius);
    context.arcTo(x, y + h, x, y, radius);
    context.arcTo(x, y, x + w, y, radius);
    context.closePath();
  }

  function withPlay(fn) {
    ctx.save();
    ctx.translate(state.view.padX + RAIL * state.view.scale, state.view.padY + RAIL * state.view.scale);
    ctx.scale(state.view.scale, state.view.scale);
    fn();
    ctx.restore();
  }

  function drawBall(ball) {
    if (ball.pocketed) return;
    const { x, y, r, number, kind } = ball;
    ctx.beginPath();
    ctx.arc(x + r * 0.14, y + r * 0.2, r, 0, TAU);
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.fill();

    const color = number === 0 ? "#f4efe6" : COLORS[number];
    const highlight = ctx.createRadialGradient(x - r * 0.32, y - r * 0.38, r * 0.08, x, y, r);
    if (kind === "stripe") {
      highlight.addColorStop(0, "#fff");
      highlight.addColorStop(1, "#d7d1c7");
    } else {
      highlight.addColorStop(0, mix(color, 0.55));
      highlight.addColorStop(1, color);
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = highlight;
    ctx.fill();

    if (kind === "stripe") {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.clip();
      ctx.fillStyle = color;
      ctx.fillRect(x - r, y - r * 0.38, r * 2, r * 0.76);
      ctx.restore();
    }

    if (number !== 0) {
      ctx.beginPath();
      ctx.arc(x, y, r * 0.42, 0, TAU);
      ctx.fillStyle = "#f7f3ea";
      ctx.fill();
      ctx.fillStyle = "#1c140b";
      ctx.font = `700 ${Math.max(7, r * 0.72)}px "Segoe UI", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(number), x, y + 0.4);
    }

    ctx.beginPath();
    ctx.arc(x, y, r - 0.4, 0, TAU);
    ctx.strokeStyle = "rgba(0, 0, 0, 0.28)";
    ctx.lineWidth = 1.15;
    ctx.stroke();
  }

  function drawAim() {
    if (!state.aiming || state.moving || state.over) return;
    const cue = cueBall();
    const dx = state.pullX;
    const dy = state.pullY;
    const dist = hypot(dx, dy);
    if (dist < 4) return;
    const power = Math.min(1, dist / MAX_PULL);
    const nx = -dx / dist;
    const ny = -dy / dist;
    withPlay(() => {
      ctx.strokeStyle = `rgba(224, 181, 106, ${0.35 + power * 0.55})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(cue.x, cue.y);
      ctx.lineTo(cue.x + nx * (110 + power * 200), cue.y + ny * (110 + power * 200));
      ctx.stroke();
      ctx.setLineDash([]);

      const tipGap = R + 12;
      const backX = cue.x - nx * tipGap;
      const backY = cue.y - ny * tipGap;
      const cueLen = 150 + power * 110;
      ctx.strokeStyle = "#e8d5b5";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(backX, backY);
      ctx.lineTo(backX - nx * cueLen, backY - ny * cueLen);
      ctx.stroke();
      ctx.strokeStyle = "#8c6a32";
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(backX - nx * cueLen * 0.2, backY - ny * cueLen * 0.2);
      ctx.lineTo(backX - nx * cueLen, backY - ny * cueLen);
      ctx.stroke();
      ctx.strokeStyle = "#c9a36a";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(backX, backY);
      ctx.lineTo(backX - nx * 14, backY - ny * 14);
      ctx.stroke();

      const barW = 110;
      const barY = cue.y + R + 22;
      ctx.fillStyle = power > 0.72 ? "#c62828" : "#e0b56a";
      ctx.fillRect(cue.x - barW / 2, barY, barW * power, 8);
      ctx.strokeStyle = "rgba(244,239,230,0.35)";
      ctx.strokeRect(cue.x - barW / 2, barY, barW, 8);
    });
  }

  function draw() {
    const cssW = canvas.getBoundingClientRect().width;
    const cssH = canvas.getBoundingClientRect().height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(state.view.dpr, 0, 0, state.view.dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    drawTable();
    withPlay(() => {
      liveBalls().forEach(drawBall);
    });
    drawAim();
  }

  let last = 0;
  function loop(now) {
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
    last = now;
    if (state.moving) {
      const steps = 8;
      const slice = dt / steps;
      for (let i = 0; i < steps; i += 1) step(slice);
      if (!anyMoving()) {
        liveBalls().forEach((ball) => {
          ball.vx = 0;
          ball.vy = 0;
        });
        state.moving = false;
        resolveShot();
      }
    }
    draw();
    requestAnimationFrame(loop);
  }

  function pointerOnCue(point) {
    const cue = cueBall();
    return hypot(point.x - cue.x, point.y - cue.y) <= R * 3.2;
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (state.moving || state.over) return;
    const point = toPlay(event.clientX, event.clientY);
    if (!pointerOnCue(point)) return;
    state.aiming = true;
    const cue = cueBall();
    state.pullX = point.x - cue.x;
    state.pullY = point.y - cue.y;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!state.aiming) return;
    const point = toPlay(event.clientX, event.clientY);
    const cue = cueBall();
    state.pullX = point.x - cue.x;
    state.pullY = point.y - cue.y;
  });

  function endAim(event) {
    if (!state.aiming) return;
    state.aiming = false;
    try {
      canvas.releasePointerCapture(event.pointerId);
    } catch (error) {
      void error;
    }
    const dist = hypot(state.pullX, state.pullY);
    if (dist < 12) return;
    const power = Math.min(1, dist / MAX_PULL);
    shoot(-state.pullX / dist, -state.pullY / dist, power);
  }

  canvas.addEventListener("pointerup", endAim);
  canvas.addEventListener("pointercancel", endAim);

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    state.view.dpr = dpr;
    updateView();
    draw();
  }

  function reset() {
    state.balls = setupBalls();
    state.turn = 1;
    state.groups = { 1: null, 2: null };
    state.moving = false;
    state.over = false;
    state.winner = null;
    state.aiming = false;
    state.firstHit = null;
    state.pocketedShot = [];
    state.cueIn = false;
    sync();
    idleHint();
    updateView();
    draw();
  }

  restartBtn.addEventListener("click", reset);
  window.addEventListener("resize", resize);

  window.__sinuca = {
    reset,
    shoot,
    snapshot() {
      return {
        turn: state.turn,
        over: state.over,
        winner: state.winner,
        groups: { ...state.groups },
        moving: state.moving,
        cueIn: state.cueIn,
        balls: state.balls.map((ball) => ({
          n: ball.number,
          kind: ball.kind,
          x: ball.x,
          y: ball.y,
          vx: ball.vx,
          vy: ball.vy,
          pocketed: ball.pocketed,
        })),
        turnText: turnEl.textContent,
        hint: hintEl.textContent,
        restart: restartBtn.textContent,
      };
    },
    waitIdle() {
      return new Promise((resolve) => {
        const tick = () => {
          if (!state.moving) resolve(window.__sinuca.snapshot());
          else requestAnimationFrame(tick);
        };
        tick();
      });
    },
    pocket(number) {
      const ball = state.balls.find((item) => item.number === number);
      if (!ball || ball.pocketed) return;
      if (!state.moving) {
        state.pocketedShot = [];
        state.cueIn = false;
        state.firstHit = state.firstHit || (number === 0 ? null : ball);
      }
      swallow(ball);
      if (number === 0) placeCue();
    },
    resolve: resolveShot,
    placeCue,
  };

  reset();
  resize();
  requestAnimationFrame(loop);
})();
