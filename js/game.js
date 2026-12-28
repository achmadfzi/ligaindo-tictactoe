/* Logika permainan Tiki-Taka-Toe Liga Indonesia */
(function () {
  "use strict";

  const D = window.TTT_DATA;
  const C = window.TTT_CATS;
  const O = window.TTT_ONLINE;
  const PLAYERS = D.players;

  // ---------- Util ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const norm = (s) =>
    s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const other = (m) => (m === "O" ? "X" : "O");

  PLAYERS.forEach((p) => {
    p._n = norm(p.name);
    p._words = norm(p.name + " " + p.aliases).split(" ");
  });

  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const LEVELS = {
    mudah: { acc: 0.5, smart: 0.35, label: "Mudah" },
    sedang: { acc: 0.75, smart: 0.75, label: "Sedang" },
    sulit: { acc: 0.93, smart: 1, label: "Sulit" },
  };
  const GRID_DIFF = { mudah: 4, normal: 2, sulit: 1 };

  // ---------- State ----------
  const saved = (() => {
    try { return JSON.parse(localStorage.getItem("ttt-liga-indo") || "{}"); } catch { return {}; }
  })();

  const S = {
    view: "home",
    mode: saved.mode || "bot",
    level: saved.level || "sedang",
    gridDiff: saved.gridDiff || "normal",
    gridStyle: saved.gridStyle || "mixed",
    timerSec: saved.timerSec ?? 40,
    localNames: saved.localNames || { O: "PEMAIN 1", X: "PEMAIN 2" },
    onlineName: saved.onlineName || "PEMAIN",
    names: { O: "KAMU", X: "BOT" },
    scores: { O: 0, X: 0 },
    maxRounds: 3,
    round: 1,
    roundResults: [],
    matchOver: false,
    starter: "O",
    myMark: "O",
    onlineConnected: false,
    roomCode: "",
    _pendingSync: null,
    rows: [], cols: [],
    board: Array(9).fill(null),
    used: new Set(),
    turn: "O",
    turnId: 0,
    over: false,
    winner: null,
    winLine: null,
    lastPlaced: -1,
    timeLeft: 40,
    lives: 3,
    dailyDate: "",
    tick: null,
    botTimeout: null,
  };

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function saveSettings() {
    localStorage.setItem("ttt-liga-indo", JSON.stringify({ mode: S.mode, level: S.level, gridDiff: S.gridDiff, gridStyle: S.gridStyle, timerSec: S.timerSec, localNames: S.localNames, onlineName: S.onlineName }));
  }

  const isHost = () => S.mode !== "online" || S.myMark === "O";
  const isHumanTurn = () => !S.over && (S.mode === "local" || S.mode === "daily" || (S.mode === "online" ? S.onlineConnected && S.turn === S.myMark : S.turn === "O"));
  const cellCats = (i) => [S.rows[Math.floor(i / 3)], S.cols[i % 3]];
  const answers = (i) => {
    const [r, c] = cellCats(i);
    return PLAYERS.filter((p) => r.test(p) && c.test(p));
  };
  const availAnswers = (i) => answers(i).filter((p) => !S.used.has(p.id));

  function setMobileMenu(open) {
    const sb = $("#sidebar");
    const btn = $("#menu-toggle");
    if (!sb || !btn) return;
    sb.classList.toggle("open", !!open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.textContent = open ? "✕ Tutup" : "☰ Menu";
  }

  function showView(v) {
    const changed = S.view !== v;
    S.view = v;
    $("#home-view").hidden = v !== "home";
    $("#game-view").hidden = v !== "game";
    if (v === "home") clearTimers();
    setMobileMenu(false);
    renderSideStats();
    if (changed) window.scrollTo({ top: 0, behavior: "instant" });
  }

  function renderHome() {
    const clubs = new Set(PLAYERS.flatMap((p) => p.clubs)).size;
    $("#hero-ball").innerHTML = C.BALL_SVG;
    $("#home-stats").innerHTML =
      `<div class="hstat"><b>${PLAYERS.length.toLocaleString("id-ID")}</b><span>PEMAIN</span></div>` +
      `<div class="hstat"><b>${clubs}</b><span>KLUB LIGA INDO</span></div>` +
      `<div class="hstat"><b>${C.all.length}</b><span>KATEGORI AKTIF</span></div>` +
      `<div class="hstat"><b>3</b><span>RONDE / BABAK</span></div>`;
  }

  function goHome() {
    if (S.mode === "online" && S.onlineConnected) {
      if (!confirm("Keluar dari room online dan kembali ke Beranda?")) return;
      leaveOnline();
    } else if (S.mode === "online" && S.roomCode) {
      leaveOnline();
    }
    closeAllModals();
    showView("home");
  }

  // ---------- Online Sync (Host-Authoritative) ----------
  function packState() {
    return {
      names: S.names,
      scores: S.scores,
      maxRounds: S.maxRounds,
      round: S.round,
      roundResults: S.roundResults,
      matchOver: S.matchOver,
      rowIds: S.rows.map((c) => c.id),
      colIds: S.cols.map((c) => c.id),
      board: S.board,
      used: Array.from(S.used),
      turn: S.turn,
      turnId: S.turnId,
      over: S.over,
      winner: S.winner,
      winLine: S.winLine,
      lastPlaced: S.lastPlaced,
      timerSec: S.timerSec,
      timeLeft: S.timeLeft,
    };
  }

  function syncOnline() {
    if (S.mode !== "online" || !isHost() || !S.onlineConnected) {
      S._pendingSync = null;
      return;
    }
    const extra = S._pendingSync || {};
    S._pendingSync = null;
    O.send({ type: "state", state: packState(), ...extra });
  }

  function applyRemoteState(msg) {
    const st = msg.state;
    if (!st) return;
    clearTimers();
    closeModal("search");
    closeModal("confirm");
    S.names = st.names;
    S.scores = st.scores;
    S.maxRounds = st.maxRounds;
    S.round = st.round;
    S.roundResults = st.roundResults;
    S.matchOver = st.matchOver;
    S.rows = st.rowIds.map((id) => C.byId[id]).filter(Boolean);
    S.cols = st.colIds.map((id) => C.byId[id]).filter(Boolean);
    S.board = st.board;
    S.used = new Set(st.used);
    S.turn = st.turn;
    S.turnId = st.turnId;
    S.over = st.over;
    S.winner = st.winner;
    S.winLine = st.winLine;
    S.lastPlaced = st.lastPlaced;
    S.timerSec = st.timerSec;
    S.timeLeft = st.timeLeft;
    renderTech();
    if (S.view !== "game") showView("game");
    renderAll();
    if (!S.over && S.timerSec > 0) S.tick = setInterval(onTick, 1000);
    if (msg.toast) toast(msg.toast, msg.toastKind || "");
    if (msg.flash != null) flashCell(msg.flash);
  }

  function leaveOnline() {
    if (O) O.disconnect();
    S.onlineConnected = false;
    S.roomCode = "";
    S.myMark = "O";
  }

  function handleOnlineMsg(msg) {
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "full") {
      leaveOnline();
      return toast("Room sudah penuh (maksimal 2 pemain).", "bad");
    }
    if (S.myMark === "X") {
      if (msg.type === "state") return applyRemoteState(msg);
      if (msg.type === "draw_req") return showDrawConfirm(msg.from, true);
      if (msg.type === "draw_res" && !msg.accept) return toast("🙅 Lawan menolak tawaran seri.", "warn");
      if (msg.type === "toast") return toast(msg.html, msg.kind || "");
      return;
    }
    // Host (O) menerima aksi dari Guest (X)
    if (msg.type === "hello") {
      S.names = { O: S.onlineName, X: (String(msg.name || "TEMAN").trim() || "TEMAN").toUpperCase().slice(0, 14) };
      S.onlineConnected = true;
      closeModal("online");
      toast(`🟢 <b>${esc(S.names.X)}</b> bergabung ke room ${esc(S.roomCode)}!`, "ok");
      S._pendingSync = { toast: `🟢 Terhubung ke room <b>${esc(S.roomCode)}</b>! Babak dimulai.`, toastKind: "ok" };
      renderSideStats();
      startMatch();
      return;
    }
    if (msg.type === "move") {
      if (S.over || S.turn !== "X" || msg.turnId !== S.turnId || S.board[msg.cell]) return;
      const p = PLAYERS[msg.pid];
      if (!p || S.used.has(p.id)) return;
      applyGuess(msg.cell, p);
      return;
    }
    if (msg.type === "skip") {
      if (S.over || S.turn !== "X" || msg.turnId !== S.turnId) return;
      const txt = `⏭️ ${esc(S.names.X)} melewati giliran.`;
      toast(txt);
      S._pendingSync = { toast: txt };
      switchTurn();
      return;
    }
    if (msg.type === "draw_req") {
      if (S.over) return;
      showDrawConfirm(S.names.X, true);
      return;
    }
    if (msg.type === "draw_res") {
      if (msg.accept && !S.over) {
        const txt = "🤝 Kedua pemain sepakat seri.";
        toast(txt, "ok");
        S._pendingSync = { toast: txt, toastKind: "ok" };
        endRound(null);
      } else if (!msg.accept) {
        toast("🙅 Lawan menolak tawaran seri.", "warn");
      }
      return;
    }
    if (msg.type === "next") {
      if (S.over) nextRound();
    }
  }

  // ---------- Flow ----------
  function startMatch() {
    if (S.mode !== "online") {
      S.names = S.mode === "bot" ? { O: "KAMU", X: "BOT" } : S.mode === "daily" ? { O: "HARIAN", X: "NYAWAMU" } : { ...S.localNames };
    }
    S.scores = { O: 0, X: 0 };
    S.round = 1;
    S.roundResults = [];
    S.matchOver = false;
    S.starter = "O";
    S.started = true;
    saveSettings();
    showView("game");
    newRound();
  }

  function nextRound() {
    if (S.mode === "online" && !isHost()) {
      O.send({ type: "next" });
      return;
    }
    if (S.mode === "daily") return newRound();
    if (S.matchOver || S.round >= S.maxRounds) return startMatch();
    S.round++;
    newRound();
  }

  function newRound() {
    clearTimers();
    closeAllModals();
    S.dailyDate = todayKey();
    const g = S.mode === "daily" ? C.generateGrid(2, "ligaindo-" + S.dailyDate, "mixed") : C.generateGrid(GRID_DIFF[S.gridDiff], null, S.gridStyle);
    S.rows = g.rows;
    S.cols = g.cols;
    S.board = Array(9).fill(null);
    S.used = new Set();
    S.over = false;
    S.winner = null;
    S.winLine = null;
    S.lastPlaced = -1;
    S.lives = 3;
    S.turn = S.mode === "daily" ? "O" : S.starter;
    renderTech();
    startTurn();
  }

  function startTurn() {
    clearTimers();
    S.turnId++;
    S.timeLeft = S.mode === "daily" ? 0 : S.timerSec;
    renderAll();
    if (S.mode !== "daily" && S.timerSec > 0) S.tick = setInterval(onTick, 1000);
    if (S.mode === "bot" && S.turn === "X") S.botTimeout = setTimeout(botMove, 1200 + Math.random() * 1600);
    syncOnline();
  }

  function onTick() {
    if (S.over) return clearTimers();
    S.timeLeft = Math.max(0, S.timeLeft - 1);
    renderScore();
    if (S.timeLeft <= 0) {
      if (S.mode === "online" && !isHost()) return; // host menentukan timeout
      closeModal("search");
      const txt = `⏱️ Waktu habis! Giliran <b>${esc(S.names[other(S.turn)])}</b>.`;
      toast(txt, "warn");
      S._pendingSync = { toast: txt, toastKind: "warn" };
      switchTurn();
    }
  }

  function clearTimers() {
    clearInterval(S.tick);
    clearTimeout(S.botTimeout);
    S.tick = S.botTimeout = null;
  }

  function switchTurn() {
    if (S.over) return;
    S.turn = other(S.turn);
    startTurn();
  }

  function findWin() {
    for (const L of LINES) {
      const [a, b, c] = L.map((i) => S.board[i] && S.board[i].mark);
      if (a && a === b && a === c) return { mark: a, line: L };
    }
    return null;
  }
  const lineOpen = (L, mark) => L.every((i) => !S.board[i] || S.board[i].mark === mark);
  const deadBoard = () => LINES.every((L) => !lineOpen(L, "O") && !lineOpen(L, "X"));

  function place(i, p, mark) {
    S.board[i] = { mark, pid: p.id };
    S.used.add(p.id);
    S.lastPlaced = i;
    if (S.mode === "daily") {
      if (S.board.every(Boolean)) return endRound("O", null);
      return startTurn();
    }
    const w = findWin();
    if (w) return endRound(w.mark, w.line);
    if (S.board.every(Boolean) || deadBoard()) return endRound(null);
    switchTurn();
  }

  function endRound(winner, line) {
    clearTimers();
    closeAllModals();
    S.over = true;
    S.winner = winner;
    S.winLine = line || null;
    if (winner) S.scores[winner]++;
    if (S.mode !== "daily") {
      S.roundResults.push(winner || "D");
      if (S.round >= S.maxRounds) S.matchOver = true;
    }
    S.starter = other(S.starter);
    renderAll();
    syncOnline();
  }

  // ---------- Aksi pemain ----------
  function applyGuess(i, p) {
    const [r, c] = cellCats(i);
    if (r.test(p) && c.test(p)) {
      const txt = `✅ <b>${esc(S.names[S.turn])}</b> memilih <b>${esc(p.name)}</b> — benar!`;
      toast(txt, "ok");
      S._pendingSync = { toast: txt, toastKind: "ok" };
      place(i, p, S.turn);
    } else if (S.mode === "daily") {
      S.lives--;
      if (S.lives <= 0) {
        toast(`❌ <b>${esc(p.name)}</b> salah — kesempatan habis!`, "bad");
        endRound(null, null);
      } else {
        toast(`❌ <b>${esc(p.name)}</b> tidak memenuhi ${esc(r.label)} × ${esc(c.label)}. Sisa ${S.lives} nyawa.`, "bad");
        renderScore();
        flashCell(i);
      }
    } else {
      const txt = `❌ <b>${esc(p.name)}</b> tidak memenuhi ${esc(r.label)} × ${esc(c.label)}. Giliran <b>${esc(S.names[other(S.turn)])}</b>.`;
      toast(txt, "bad");
      S._pendingSync = { toast: txt, toastKind: "bad", flash: i };
      switchTurn();
      flashCell(i);
    }
  }

  function choosePlayer(i, p, turnId) {
    if (turnId !== S.turnId || S.over || S.board[i]) return;
    if (S.used.has(p.id)) return toast("Pemain ini sudah dipakai di papan.", "warn");
    closeModal("search");
    if (S.mode === "online" && !isHost()) {
      O.send({ type: "move", cell: i, pid: p.id, turnId });
      return;
    }
    applyGuess(i, p);
  }

  function skipTurn() {
    if (!isHumanTurn()) return;
    if (S.mode === "online" && !isHost()) {
      O.send({ type: "skip", turnId: S.turnId });
      return;
    }
    const txt = `⏭️ ${esc(S.names[S.turn])} melewati giliran.`;
    toast(txt);
    S._pendingSync = { toast: txt };
    switchTurn();
  }

  function showDrawConfirm(from, isOnline) {
    const to = isOnline ? S.names[S.myMark] : S.names[other(S.turn)];
    openModal(
      "confirm",
      `<div class="modal-head"><h2>TAWARAN SERI</h2></div>
       <div class="modal-body"><p style="margin:0 0 18px;font-size:17px"><b>${esc(to)}</b>, ${esc(from)} menawarkan hasil <b>SERI</b> untuk ronde ini. Terima?</p>
       <div style="display:flex;gap:10px;justify-content:flex-end"><button class="btn btn-red" data-no>TOLAK</button><button class="btn btn-green" data-yes>TERIMA</button></div></div>`,
      (m) => {
        $("[data-yes]", m).onclick = () => {
          closeModal("confirm");
          if (isOnline && !isHost()) {
            O.send({ type: "draw_res", accept: true });
          } else {
            const txt = "🤝 Ronde berakhir seri.";
            toast(txt, "ok");
            S._pendingSync = { toast: txt, toastKind: "ok" };
            endRound(null);
          }
        };
        $("[data-no]", m).onclick = () => {
          closeModal("confirm");
          if (isOnline) O.send({ type: "draw_res", accept: false });
          toast("Tawaran seri ditolak.", "warn");
        };
      },
      { noClose: true }
    );
  }

  function requestDraw() {
    if (!isHumanTurn()) return;
    if (S.mode === "bot") {
      const filled = S.board.filter(Boolean).length;
      const botCanWin = LINES.some((L) => lineOpen(L, "X") && L.some((i) => !S.board[i] && availAnswers(i).length));
      if (filled >= 6 || !botCanWin) {
        toast("🤝 BOT menerima tawaran seri.", "ok");
        endRound(null);
      } else {
        toast("🙅 BOT menolak tawaran seri. Lanjutkan!", "warn");
      }
    } else if (S.mode === "online") {
      O.send({ type: "draw_req", from: S.names[S.myMark] });
      toast("🤝 Tawaran seri dikirim ke lawan…");
    } else {
      showDrawConfirm(S.names[S.turn], false);
    }
  }

  // ---------- Bot ----------
  function botMove() {
    if (S.over || S.mode !== "bot" || S.turn !== "X") return;
    const L = LEVELS[S.level];
    const empty = [...Array(9).keys()].filter((i) => !S.board[i]);
    if (!empty.length) return;
    const smart = Math.random() < L.smart;
    const playable = empty.filter((i) => availAnswers(i).length);
    const pool = smart && playable.length ? playable : empty;

    const lineMove = (mark) => {
      for (const Ln of LINES) {
        const marks = Ln.filter((i) => S.board[i] && S.board[i].mark === mark).length;
        const free = Ln.filter((i) => !S.board[i] && pool.includes(i));
        if (marks === 2 && free.length === 1) return free[0];
      }
      return null;
    };

    let cell = null;
    if (smart) {
      cell = lineMove("X") ?? lineMove("O");
      if (cell == null && pool.includes(4)) cell = 4;
      if (cell == null) {
        const corners = [0, 2, 6, 8].filter((i) => pool.includes(i));
        cell = corners.length && Math.random() < 0.6 ? rand(corners) : rand(pool);
      }
    } else {
      cell = rand(pool);
    }

    const [r, c] = cellCats(cell);
    const opts = availAnswers(cell);
    if (opts.length && Math.random() < L.acc) {
      const p = rand(opts);
      toast(`🤖 BOT memilih <b>${esc(p.name)}</b> untuk ${esc(r.label)} × ${esc(c.label)} ✅`, "ok");
      place(cell, p, "X");
    } else {
      let wrongPool = PLAYERS.filter((p) => !S.used.has(p.id) && r.test(p) !== c.test(p));
      if (!wrongPool.length) wrongPool = PLAYERS.filter((p) => !(r.test(p) && c.test(p)));
      const p = rand(wrongPool);
      toast(`🤖 BOT menebak <b>${esc(p.name)}</b> untuk ${esc(r.label)} × ${esc(c.label)} — salah ❌`, "bad");
      switchTurn();
      flashCell(cell);
    }
  }

  // ---------- Render ----------
  function renderAll() {
    renderScore();
    renderTurn();
    renderResult();
    renderBoard();
  }

  function renderScore() {
    const rb = $("#roundbar");
    if (S.mode === "daily") {
      rb.hidden = true;
      const filled = S.board.filter(Boolean).length;
      const hearts = "❤️".repeat(Math.max(0, S.lives)) + "🖤".repeat(Math.max(0, 3 - S.lives));
      $("#scorebar").innerHTML =
        `<span class="sb-name active">📅 ${esc(S.dailyDate)}</span>` +
        `<span class="sb-score">${filled}/9</span>` +
        `<span class="sb-name">${hearts}</span>`;
      const mt = $("#modal-timer");
      if (mt) mt.textContent = hearts;
      return;
    }
    rb.hidden = false;
    const dots = [];
    for (let r = 1; r <= S.maxRounds; r++) {
      const res = S.roundResults[r - 1];
      if (res) {
        const lbl = res === "D" ? "=" : res;
        dots.push(`<span class="rdot win-${res}" title="Ronde ${r}: ${res === "D" ? "Seri" : esc(S.names[res])}">${lbl}</span>`);
      } else {
        dots.push(`<span class="rdot ${r === S.round && !S.over ? "cur" : ""}">R${r}</span>`);
      }
    }
    const roomTag = S.mode === "online"
      ? `<span class="room-pill ${S.onlineConnected ? "" : "off"}">${S.onlineConnected ? `🟢 ROOM ${esc(S.roomCode)}` : S.roomCode ? `⏳ ROOM ${esc(S.roomCode)}` : "🔴 TERPUTUS"}</span>`
      : "";
    rb.innerHTML = `<span>BABAK · RONDE ${S.round}/${S.maxRounds}</span><span class="rdots">${dots.join("")}</span>${roomTag}`;

    const act = (m) => (S.turn === m && !S.over ? "active" : "");
    const low = S.timerSec > 0 && S.timeLeft <= 10 && !S.over ? "low" : "";
    const t = S.timerSec > 0 ? fmt(Math.max(0, S.timeLeft)) : "∞";
    $("#scorebar").innerHTML =
      `<span class="sb-name ${act("X")}"><span class="sb-mark X">X</span>${esc(S.names.X)}</span>` +
      `<span class="sb-score">${S.scores.X}-${S.scores.O}</span>` +
      `<span class="sb-name ${act("O")}"><span class="sb-mark O">O</span>${esc(S.names.O)}</span>` +
      `<span class="sb-timer ${low}">${S.over ? "–" : t}</span>`;
    const mt = $("#modal-timer");
    if (mt) mt.textContent = t;
  }

  function renderTurn() {
    const tb = $("#turnbox");
    if (S.mode === "daily") {
      tb.innerHTML = S.over
        ? `<button class="btn btn-green" data-act="next">MAIN ULANG HARIAN ↻</button>`
        : `<button class="btn btn-red" data-act="giveup">SELESAI / LIHAT JAWABAN</button>`;
      return;
    }
    if (S.over) {
      tb.innerHTML = S.matchOver
        ? `<button class="btn btn-green" data-act="newmatch">MAIN BABAK BARU ↻</button>`
        : `<button class="btn btn-green" data-act="next">RONDE ${S.round + 1}/${S.maxRounds} ▶</button>`;
    } else if (S.mode === "online" && !S.onlineConnected) {
      tb.innerHTML = `<button class="btn btn-orange" data-act="reopen">${S.roomCode ? `ROOM ${esc(S.roomCode)} · MENUNGGU` : "ROOM TERPUTUS · BUKA"}</button>`;
    } else if (isHumanTurn()) {
      const who = (S.mode === "bot" || S.mode === "online") ? "GILIRANMU" : `GILIRAN ${esc(S.names[S.turn])}`;
      tb.innerHTML = `<div class="row"><span class="btn turn-${S.turn}">${who}</span><button class="btn btn-red" data-act="skip">LEWATI</button></div>
        <button class="btn btn-orange" data-act="draw">MINTA SERI</button>`;
    } else {
      const opp = S.mode === "online" ? `GILIRAN ${esc(S.names[S.turn])}` : "GILIRAN BOT";
      tb.innerHTML = `<span class="btn turn-them">${opp}<span class="dots"></span></span>`;
    }
  }

  function renderResult() {
    const el = $("#result");
    if (!S.over) { el.hidden = true; return; }
    el.hidden = false;
    if (S.mode === "daily") {
      el.className = "result " + (S.winner ? "win-" + S.winner : "");
      const filled = S.board.filter(Boolean).length;
      const title = filled === 9 ? "🏆 SEMPURNA! 9/9 GRID HARIAN!" : `📅 SKOR HARIAN: ${filled}/9`;
      el.innerHTML = `${title}<small>Klik kotak mana pun untuk melihat semua jawaban yang mungkin.</small>`;
      return;
    }
    if (S.matchOver) {
      const mw = S.scores.O > S.scores.X ? "O" : S.scores.X > S.scores.O ? "X" : null;
      el.className = "result " + (mw ? "win-" + mw : "");
      const skor = `${S.scores.X}–${S.scores.O}`;
      const myWin = S.mode === "online" ? mw === S.myMark : mw === "O";
      const title = mw
        ? (S.mode === "bot"
          ? (mw === "O" ? `🏆 KAMU MENANG BABAK INI! (${skor})` : `🤖 BOT MENANG BABAK INI! (${skor})`)
          : S.mode === "online"
            ? (myWin ? `🏆 KAMU MENANG BABAK INI! (${skor})` : `🏆 ${esc(S.names[mw])} MENANG BABAK INI! (${skor})`)
            : `🏆 ${esc(S.names[mw])} MENANG BABAK INI! (${skor})`)
        : `🤝 BABAK BERAKHIR SERI! (${skor})`;
      const hist = S.roundResults.map((r, idx) => `R${idx + 1}: ${r === "D" ? "Seri" : esc(S.names[r])}`).join(" · ");
      el.innerHTML = `${title}<small>Selesai 3 ronde (${hist}). Klik kotak mana pun untuk melihat semua jawaban.</small>`;
      return;
    }
    el.className = "result " + (S.winner ? "win-" + S.winner : "");
    const title = S.winner
      ? (S.mode === "bot"
        ? (S.winner === "O" ? `🏆 RONDE ${S.round}/3: KAMU MENANG!` : `🤖 RONDE ${S.round}/3: BOT MENANG!`)
        : S.mode === "online"
          ? (S.winner === S.myMark ? `🏆 RONDE ${S.round}/3: KAMU MENANG!` : `🏆 RONDE ${S.round}/3: ${esc(S.names[S.winner])} MENANG!`)
          : `🏆 RONDE ${S.round}/3: ${esc(S.names[S.winner])} MENANG!`)
      : `🤝 RONDE ${S.round}/3 BERAKHIR SERI`;
    el.innerHTML = `${title}<small>Klik kotak mana pun untuk melihat jawaban, atau lanjut ke Ronde ${S.round + 1}/${S.maxRounds}.</small>`;
  }

  function iconHTML(cat) {
    return cat.icon();
  }

  function headerCell(cat) {
    const tip = cat.desc ? cat.desc.replace(/<[^>]+>/g, "") : cat.name;
    return `<div class="hcell" data-tip="${esc(tip)}" title="${esc(tip)}"><div class="hicon">${iconHTML(cat)}</div><div class="hlabel">${esc(cat.label)}</div></div>`;
  }

  function markSVG(mark) {
    return mark === "O"
      ? C.jerseySVG("#1e4fd8", "#163ca6", "plain", { text: "O", tc: "#fff", collar: "#fff" })
      : C.jerseySVG("#f5f5f5", "#d9d9d9", "plain", { text: "X", tc: "#151515", collar: "#151515" });
  }

  function boardCell(i) {
    const r = Math.floor(i / 3), c = i % 3;
    const v = S.board[i];
    const cls = ["cell"];
    if ((r + c) % 2) cls.push("alt");
    let inner;
    if (v) {
      const p = PLAYERS[v.pid];
      inner = `<div class="jw">${markSVG(v.mark)}</div><div class="pname">${esc(p.short)}</div>`;
      if (S.winLine && S.winLine.includes(i)) cls.push("win");
      if (S.lastPlaced === i) cls.push("pop");
      if (S.over) cls.push("revealable");
    } else if (S.over) {
      const n = answers(i).length;
      cls.push("revealable");
      inner = `<div class="count">${n}</div><div class="count-lbl">JAWABAN · LIHAT</div>`;
    } else {
      const can = isHumanTurn();
      if (can) cls.push("clickable");
      inner = `<div class="jw">${C.emptyJerseySVG()}</div><div class="pname dim">${can ? "PILIH PEMAIN" : "&nbsp;"}</div>`;
    }
    return `<button class="${cls.join(" ")}" data-i="${i}" aria-label="Kotak ${i + 1}">${inner}</button>`;
  }

  function renderBoard() {
    let html = `<div class="hcell corner"><div class="hicon">${C.BALL_SVG}</div><div class="hlabel">TIKI-TAKA-TOE</div></div>`;
    html += S.cols.map(headerCell).join("");
    for (let r = 0; r < 3; r++) {
      html += headerCell(S.rows[r]);
      for (let c = 0; c < 3; c++) html += boardCell(r * 3 + c);
    }
    $("#board").innerHTML = html;
  }

  function flashCell(i) {
    const el = $(`.cell[data-i="${i}"]`);
    if (!el) return;
    el.classList.remove("shake");
    void el.offsetWidth;
    el.classList.add("shake");
    setTimeout(() => el.classList.remove("shake"), 500);
  }

  function renderTech() {
    const cats = [...S.cols, ...S.rows];
    const lines = cats.filter((c) => c.desc).map((c) => `<p>${c.desc}</p>`).join("");
    $("#tech").innerHTML = `
      <div class="tech-head"><h3>TECHNICAL AREA</h3><span>Terakhir diperbarui: ${esc(D.updated)}</span></div>
      ${lines}
      <p>Kategori klub hanya menghitung pemain yang pernah masuk skuad tim utama klub tersebut di kasta tertinggi Liga Indonesia (1995–2026). Akademi/tim junior tidak dihitung.</p>
      <p>Kategori negara/benua berdasarkan negara asal pemain. Setiap pemain hanya boleh dipakai satu kali per ronde.</p>
      <p>Jawaban salah, waktu habis, atau menekan <b>LEWATI</b> membuat giliran berpindah ke lawan.</p>`;
  }

  function renderSideStats() {
    const clubs = new Set(PLAYERS.flatMap((p) => p.clubs)).size;
    $("#side-stats").innerHTML = `<b>${PLAYERS.length.toLocaleString("id-ID")}</b> pemain<br><b>${clubs}</b> klub Liga Indonesia<br><b>${C.all.length}</b> kategori aktif<br><span style="font-size:12px">Sumber: Transfermarkt + Arsip 95–07</span>`;
    $$(".side-item").forEach((b) => b.classList.remove("active"));
    const key = S.view === "home" ? "home" : `new-${S.mode}`;
    const a = $(`.side-item[data-action="${key}"]`);
    if (a) a.classList.add("active");
  }

  // ---------- Modal ----------
  function openModal(name, html, setup, opt = {}) {
    closeModal(name);
    const bd = document.createElement("div");
    bd.className = "backdrop";
    bd.dataset.modal = name;
    bd.innerHTML = `<div class="modal ${opt.wide ? "wide" : ""}">${html}</div>`;
    if (!opt.noClose) {
      bd.addEventListener("mousedown", (e) => { if (e.target === bd) closeModal(name); });
      $$("[data-close]", bd).forEach((b) => (b.onclick = () => closeModal(name)));
    }
    $("#modal-root").appendChild(bd);
    setup && setup(bd);
    return bd;
  }
  function closeModal(name) {
    if (name === "search" && document.activeElement && document.activeElement.blur) document.activeElement.blur();
    $$(`.backdrop[data-modal="${name}"]`).forEach((m) => m.remove());
  }
  function closeAllModals() {
    $("#modal-root").innerHTML = "";
  }

  const miniIcon = (cat) => `<span class="mini">${cat.icon()}</span>`;

  function searchPlayers(q) {
    const t = norm(q);
    if (t.length < 2) return [];
    const toks = t.split(" ");
    const res = PLAYERS.filter((p) => p._n.includes(t) || toks.every((k) => p._words.some((w) => w.startsWith(k))));
    const score = (p) => (p._n.startsWith(t) ? 0 : p._words.some((w) => w.startsWith(toks[0])) ? 1 : 2);
    return res.sort((a, b) => score(a) - score(b) || a.name.localeCompare(b.name)).slice(0, 8);
  }

  function openSearch(i) {
    const [r, c] = cellCats(i);
    const turnId = S.turnId;
    openModal(
      "search",
      `<div class="modal-head"><div class="pair">${miniIcon(r)}<span>${esc(r.label)}</span><span class="times">×</span>${miniIcon(c)}<span>${esc(c.label)}</span></div><button class="xbtn" data-close>✕</button></div>
       <div class="modal-body">
         <input class="search" id="q" placeholder="Ketik nama pemain (min. 2 huruf)…" autocomplete="off" spellcheck="false" />
         <ul class="results" id="results"></ul>
         <div class="hint">${S.mode === "daily" ? "Gunakan ↑ ↓ lalu Enter. Jawaban salah = berkurang 1 nyawa." : "Gunakan ↑ ↓ lalu Enter. Jawaban salah = giliran pindah ke lawan."}</div>
       </div>
       <div class="modal-foot"><span>${S.mode === "daily" ? "Mode: <b>Tantangan Harian</b>" : `Giliran: <b>${esc(S.names[S.turn])}</b>`}</span><span>${S.mode === "daily" ? `<b id="modal-timer">${"❤️".repeat(S.lives) + "🖤".repeat(3 - S.lives)}</b>` : `⏱️ <b id="modal-timer">${S.timerSec > 0 ? fmt(S.timeLeft) : "∞"}</b>`}</span></div>`,
      (m) => {
        const input = $("#q", m);
        const ul = $("#results", m);
        let list = [];
        let sel = 0;
        const draw = () => {
          if (!input.value.trim() || norm(input.value).length < 2) {
            ul.innerHTML = `<li class="empty">Mulai ketik nama pemain…</li>`;
            return;
          }
          if (!list.length) {
            ul.innerHTML = `<li class="empty">Pemain tidak ditemukan di database.</li>`;
            return;
          }
          ul.innerHTML = list
            .map((p, k) => {
              const used = S.used.has(p.id);
              return `<li data-k="${k}" class="${k === sel ? "sel" : ""} ${used ? "used" : ""}"><span>${esc(p.name)}</span>${used ? '<span class="tag">SUDAH DIPAKAI</span>' : ""}</li>`;
            })
            .join("");
        };
        input.addEventListener("input", () => { list = searchPlayers(input.value); sel = 0; draw(); });
        input.addEventListener("keydown", (e) => {
          if (e.key === "ArrowDown") { sel = Math.min(sel + 1, list.length - 1); draw(); e.preventDefault(); }
          else if (e.key === "ArrowUp") { sel = Math.max(sel - 1, 0); draw(); e.preventDefault(); }
          else if (e.key === "Enter" && list[sel]) { choosePlayer(i, list[sel], turnId); }
        });
        ul.addEventListener("click", (e) => {
          const li = e.target.closest("li[data-k]");
          if (li) choosePlayer(i, list[+li.dataset.k], turnId);
        });
        draw();
        setTimeout(() => {
          try { input.focus({ preventScroll: true }); } catch { input.focus(); }
        }, 30);
      }
    );
  }

  function openAnswers(i) {
    const [r, c] = cellCats(i);
    const ans = answers(i);
    const owner = {};
    S.board.forEach((v) => v && (owner[v.pid] = v.mark));
    const items = ans
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((p) => `<div class="${owner[p.id] === "O" ? "used" : owner[p.id] === "X" ? "usedX" : ""}">${esc(p.name)}</div>`)
      .join("");
    openModal(
      "answers",
      `<div class="modal-head"><div class="pair">${miniIcon(r)}<span>${esc(r.label)}</span><span class="times">×</span>${miniIcon(c)}<span>${esc(c.label)}</span></div><button class="xbtn" data-close>✕</button></div>
       <div class="modal-body"><p class="hint" style="margin:0 0 12px">${ans.length} jawaban di database.${S.mode === "daily" ? " Biru = jawabanmu." : ` Biru = dipakai ${esc(S.names.O)}, putih = dipakai ${esc(S.names.X)}.`}</p>
       <div class="answers">${items || '<p class="hint">Tidak ada.</p>'}</div></div>`,
      null,
      { wide: true }
    );
  }

  function openOnlineModal(initialTab = "create", prefillCode = "") {
    let tab = prefillCode ? "join" : initialTab;
    const st = { gridStyle: S.gridStyle, gridDiff: S.gridDiff, timerSec: S.timerSec };
    const seg = (key, opts) =>
      `<div class="seg" data-key="${key}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" class="${String(st[key]) === String(v) ? "on" : ""}">${l}</button>`).join("")}</div>`;

    const activeBanner = S.mode === "online" && S.roomCode
      ? `<div class="status-box ${S.onlineConnected ? "ok" : ""}" style="margin:0 0 14px">
           ${S.onlineConnected ? `🟢 Sedang terhubung di Room <b>${esc(S.roomCode)}</b> (${esc(S.names.O)} vs ${esc(S.names.X)})` : `⏳ Menunggu teman di Room <b>${esc(S.roomCode)}</b>`}
           <div style="margin-top:8px"><button type="button" class="btn btn-red" id="leaveRoomBtn" style="font-size:13px;padding:6px 12px">KELUAR ROOM</button></div>
         </div>`
      : "";

    openModal(
      "online",
      `<div class="modal-head"><h2>ONLINE (KODE ROOM)</h2><button class="xbtn" data-close>✕</button></div>
       <div class="modal-body">
         ${activeBanner}
         <div class="field"><label>NAMA KAMU</label><input class="search" id="onName" maxlength="14" value="${esc(S.onlineName)}" placeholder="Nama panggilan…" style="font-size:16px;padding:10px 12px"></div>
         <div class="tabs">
           <button type="button" data-tab="create" class="${tab === "create" ? "on" : ""}">🏠 Buat Room</button>
           <button type="button" data-tab="join" class="${tab === "join" ? "on" : ""}">🚀 Gabung Room</button>
         </div>

         <div data-pane="create">
           <div class="field"><label>VARIASI KATEGORI</label>${seg("gridStyle", [["mixed", "🎲 Campuran"], ["nonclub", "🌍 Non-Klub"], ["clubs", "🏟️ Antar Klub"]])}</div>
           <div class="field"><label>KESULITAN GRID</label>${seg("gridDiff", [["mudah", "Mudah (≥4)"], ["normal", "Normal (≥2)"], ["sulit", "Sulit (≥1)"]])}</div>
           <div class="field"><label>WAKTU PER GILIRAN</label>${seg("timerSec", [[30, "30 dtk"], [40, "40 dtk"], [60, "60 dtk"], [0, "Tanpa batas"]])}</div>
           <button type="button" class="btn btn-green" id="createBtn" style="width:100%;font-size:20px;padding:13px">BUAT ROOM 🌐</button>
           <div id="roomReady" hidden>
             <div class="code-box">
               <div class="hint" style="margin:0 0 6px">Kirim kode ini ke temanmu (3 ronde per babak):</div>
               <div class="code-val" id="codeVal">-----</div>
               <div class="code-actions">
                 <button type="button" class="btn btn-green" id="copyCode">📋 SALIN KODE</button>
                 <button type="button" class="btn btn-ghost" id="copyLink" hidden>🔗 SALIN LINK</button>
               </div>
             </div>
             <div class="status-box" id="hostStatus">⏳ Menunggu teman bergabung<span class="dots"></span></div>
           </div>
         </div>

         <div data-pane="join">
           <div class="field"><label>MASUKKAN KODE ROOM</label>
             <input class="code-input" id="joinCode" maxlength="8" value="${esc(prefillCode)}" placeholder="K7M4P" autocomplete="off" spellcheck="false" />
           </div>
           <button type="button" class="btn btn-green" id="joinBtn" style="width:100%;font-size:20px;padding:13px">GABUNG ROOM 🚀</button>
           <div class="status-box" id="joinStatus" hidden></div>
         </div>

         <p class="hint" style="margin:14px 0 0">Koneksi lewat WebSocket terenkripsi (WSS) — lancar lintas Wi-Fi, jaringan seluler berbeda, dan beda kota.</p>
       </div>`,
      (m) => {
        const syncTabs = () => {
          $$(".tabs button", m).forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
          $$("[data-pane]", m).forEach((p) => (p.style.display = p.dataset.pane === tab ? "" : "none"));
        };
        $$(".tabs button", m).forEach((b) => (b.onclick = () => { tab = b.dataset.tab; syncTabs(); }));
        $$(".seg", m).forEach((sg) =>
          sg.addEventListener("click", (e) => {
            const b = e.target.closest("button[data-v]");
            if (!b) return;
            const key = sg.dataset.key;
            st[key] = key === "timerSec" ? +b.dataset.v : b.dataset.v;
            $$("button", sg).forEach((x) => x.classList.toggle("on", x === b));
          })
        );
        syncTabs();

        const leaveBtn = $("#leaveRoomBtn", m);
        if (leaveBtn) {
          leaveBtn.onclick = () => {
            leaveOnline();
            S.mode = "bot";
            closeModal("online");
            renderSideStats();
            startMatch();
            toast("Keluar dari room online.");
          };
        }

        const getName = () => {
          const v = ($("#onName", m).value.trim() || "PEMAIN").toUpperCase().slice(0, 14);
          S.onlineName = v;
          saveSettings();
          return v;
        };

        const copyText = (txt, msg) => {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).then(() => toast(msg, "ok")).catch(() => prompt("Salin manual:", txt));
          } else {
            prompt("Salin manual:", txt);
          }
        };

        $("#createBtn", m).onclick = () => {
          const myName = getName();
          Object.assign(S, st);
          saveSettings();
          const btn = $("#createBtn", m);
          const ready = $("#roomReady", m);
          const status = $("#hostStatus", m);
          btn.disabled = true;
          btn.textContent = "MEMBUAT ROOM…";
          O.createRoom({
            onRoomReady: (code) => {
              S.mode = "online";
              S.myMark = "O";
              S.roomCode = code;
              S.onlineConnected = false;
              S.names = { O: myName, X: "MENUNGGU…" };
              renderSideStats();
              renderScore();
              renderTurn();
              btn.hidden = true;
              ready.hidden = false;
              $("#codeVal", m).textContent = code;
              status.className = "status-box";
              status.innerHTML = `⏳ Menunggu teman memasukkan kode <b>${esc(code)}</b><span class="dots"></span>`;
              $("#copyCode", m).onclick = () => copyText(code, `📋 Kode room <b>${esc(code)}</b> disalin!`);
              const url = O.inviteUrl(code);
              const linkBtn = $("#copyLink", m);
              if (url) {
                linkBtn.hidden = false;
                linkBtn.onclick = () => copyText(url, "🔗 Link undangan room disalin!");
              }
            },
            onConnect: () => {
              status.className = "status-box ok";
              status.textContent = "🟢 Teman terhubung! Memulai babak…";
            },
            onMessage: handleOnlineMsg,
            onDisconnect: (reason) => {
              S.onlineConnected = false;
              clearTimers();
              renderAll();
              toast(`🔴 ${esc(reason)}`, "bad");
            },
            onError: (msg) => {
              btn.disabled = false;
              btn.hidden = false;
              btn.textContent = "BUAT ROOM 🌐";
              ready.hidden = false;
              status.className = "status-box err";
              status.textContent = "❌ " + msg;
            },
          });
        };

        const doJoin = () => {
          const myName = getName();
          const code = O.cleanCode($("#joinCode", m).value);
          const status = $("#joinStatus", m);
          const btn = $("#joinBtn", m);
          status.hidden = false;
          status.className = "status-box";
          status.innerHTML = `⏳ Menghubungi room <b>${esc(code)}</b><span class="dots"></span>`;
          btn.disabled = true;
          O.joinRoom(code, {
            onConnect: () => {
              S.mode = "online";
              S.myMark = "X";
              S.roomCode = code;
              S.onlineConnected = true;
              renderSideStats();
              status.className = "status-box ok";
              status.textContent = "🟢 Terhubung! Menunggu papan dari host…";
              O.send({ type: "hello", name: myName });
              closeModal("online");
            },
            onMessage: handleOnlineMsg,
            onDisconnect: (reason) => {
              S.onlineConnected = false;
              clearTimers();
              renderAll();
              toast(`🔴 ${esc(reason)}`, "bad");
            },
            onError: (msg) => {
              btn.disabled = false;
              status.hidden = false;
              status.className = "status-box err";
              status.textContent = "❌ " + msg;
            },
          });
        };

        $("#joinBtn", m).onclick = doJoin;
        $("#joinCode", m).addEventListener("keydown", (e) => { if (e.key === "Enter") doJoin(); });
        if (prefillCode) setTimeout(() => $("#onName", m).focus(), 40);
      }
    );
  }

  function openSetup(presetMode) {
    const startMode = presetMode || (S.mode === "online" ? "bot" : S.mode);
    const st = { mode: startMode, level: S.level, gridDiff: S.gridDiff, gridStyle: S.gridStyle, timerSec: S.timerSec };
    const seg = (key, opts) =>
      `<div class="seg" data-key="${key}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" class="${String(st[key]) === String(v) ? "on" : ""}">${l}</button>`).join("")}</div>`;
    openModal(
      "setup",
      `<div class="modal-head"><h2>PENGATURAN GAME</h2><button class="xbtn" data-close>✕</button></div>
       <div class="modal-body">
         <div class="field"><label>MODE</label>${seg("mode", [["bot", "🤖 Lawan Komputer"], ["local", "👥 2 Pemain (1 Perangkat)"], ["daily", "📅 Tantangan Harian"]])}</div>
         <div class="field" data-for="bot"><label>LEVEL BOT</label>${seg("level", [["mudah", "Mudah"], ["sedang", "Sedang"], ["sulit", "Sulit"]])}</div>
         <div class="field" data-for="local"><label>NAMA PEMAIN</label>
           <div class="names"><div><div class="lbl">Pemain O (biru)</div><input id="nO" maxlength="14" value="${esc(S.localNames.O)}"></div>
           <div><div class="lbl">Pemain X (putih)</div><input id="nX" maxlength="14" value="${esc(S.localNames.X)}"></div></div></div>
         <div class="field" data-for="daily"><label>ATURAN HARIAN</label><p class="hint" style="margin:0">Grid sama untuk semua pemain hari ini (${esc(todayKey())}). Isi 9 kotak dengan maksimal 3 kali salah, tanpa batas waktu.</p></div>
         <div class="field" data-not="daily"><label>VARIASI KATEGORI</label>${seg("gridStyle", [["mixed", "🎲 Campuran (Rekomendasi)"], ["nonclub", "🌍 Negara, Prestasi & Era"], ["clubs", "🏟️ Khusus Antar Klub"]])}</div>
         <div class="field" data-not="daily"><label>KESULITAN GRID</label>${seg("gridDiff", [["mudah", "Mudah (≥4 jawaban)"], ["normal", "Normal (≥2)"], ["sulit", "Sulit (≥1)"]])}</div>
         <div class="field" data-not="daily"><label>WAKTU PER GILIRAN</label>${seg("timerSec", [[20, "20 dtk"], [30, "30 dtk"], [40, "40 dtk"], [60, "60 dtk"], [0, "Tanpa batas"]])}</div>
         <button class="btn btn-green" id="startBtn" style="width:100%;font-size:22px;padding:14px">MULAI MAIN ⚽</button>
       </div>`,
      (m) => {
        const sync = () => {
          $$("[data-for]", m).forEach((f) => (f.style.display = f.dataset.for === st.mode ? "" : "none"));
          $$("[data-not]", m).forEach((f) => (f.style.display = f.dataset.not === st.mode ? "none" : ""));
        };
        $$(".seg", m).forEach((sg) =>
          sg.addEventListener("click", (e) => {
            const b = e.target.closest("button[data-v]");
            if (!b) return;
            const key = sg.dataset.key;
            st[key] = key === "timerSec" ? +b.dataset.v : b.dataset.v;
            $$("button", sg).forEach((x) => x.classList.toggle("on", x === b));
            sync();
          })
        );
        sync();
        $("#startBtn", m).onclick = () => {
          leaveOnline();
          Object.assign(S, st);
          S.localNames = {
            O: ($("#nO", m).value.trim() || "PEMAIN 1").toUpperCase(),
            X: ($("#nX", m).value.trim() || "PEMAIN 2").toUpperCase(),
          };
          closeModal("setup");
          renderSideStats();
          startMatch();
        };
      },
      { noClose: false }
    );
  }

  function openRules() {
    openModal(
      "rules",
      `<div class="modal-head"><h2>CARA BERMAIN</h2><button class="xbtn" data-close>✕</button></div>
       <div class="modal-body rules">
         <ol>
           <li>Papan berisi 3 kategori di atas (kolom) dan 3 kategori di kiri (baris): klub Liga Indonesia, negara asal, prestasi, atau posisi.</li>
           <li>Pada giliranmu, klik sebuah kotak lalu ketik nama pemain yang memenuhi <b>kedua</b> kategori. Contoh: kotak <b>PERSIJA × PERSIB</b> → pemain yang pernah membela Persija <i>dan</i> Persib.</li>
           <li>Jika benar, kotak menjadi milikmu (<b>O</b> biru atau <b>X</b> putih). Jika salah, giliran pindah ke lawan.</li>
           <li>Satu pemain hanya boleh dipakai sekali per ronde.</li>
           <li>Dapatkan 3 kotak berjajar (horizontal, vertikal, atau diagonal) untuk memenangkan ronde. <b>1 babak terdiri dari 3 ronde</b> — skor terbanyak setelah 3 ronde memenangkan babak.</li>
           <li>Waktu per giliran terbatas. Kamu juga bisa <b>LEWATI</b> giliran atau <b>MINTA SERI</b>.</li>
           <li>Setelah ronde selesai, klik kotak mana pun untuk melihat semua jawaban yang ada di database.</li>
         </ol>
         <p class="hint">Database mencakup pemain yang pernah berkompetisi di kasta tertinggi Liga Indonesia periode 1995–2026. Klub yang berganti nama/lisensi digabung (lihat Technical Area).</p>
       </div>`
    );
  }

  function openDatabase() {
    const clubOpts = Object.entries(D.CLUBS)
      .sort((a, b) => a[1].name.localeCompare(b[1].name))
      .map(([id, c]) => `<option value="${id}">${esc(c.name)}</option>`)
      .join("");
    const tagChip = { T: ["t", "TIMNAS"], J: ["j", "JUARA"], S: ["s", "TOP SKOR"], N: ["n", "NATURALISASI"], A: ["", "LUAR NEGERI"], M: ["", "MARQUEE"], P: ["", "PAPUA"], E1: ["", "95–07"], E2: ["", "08–15"], E3: ["", "17–26"] };
    const posName = { GK: "Kiper", DF: "Bek", MF: "Gelandang", FW: "Penyerang" };
    openModal(
      "db",
      `<div class="modal-head"><h2>DATABASE PEMAIN (${PLAYERS.length})</h2><button class="xbtn" data-close>✕</button></div>
       <div class="modal-body">
         <div class="dbtools"><input id="dbq" placeholder="Cari nama…" autocomplete="off"><select id="dbc"><option value="">Semua klub</option>${clubOpts}</select></div>
         <table class="dbtable"><thead><tr><th>PEMAIN</th><th>POSISI</th><th>KLUB (LIGA INDONESIA)</th><th>KETERANGAN</th></tr></thead><tbody id="dbbody"></tbody></table>
       </div>`,
      (m) => {
        const draw = () => {
          const q = norm($("#dbq", m).value);
          const club = $("#dbc", m).value;
          const filtered = PLAYERS.filter((p) => (!q || p._n.includes(q) || p._words.some((w) => w.startsWith(q))) && (!club || p.clubs.includes(club)))
            .sort((a, b) => a.name.localeCompare(b.name));
          const MAX = 120;
          const slice = filtered.slice(0, MAX);
          const rows = slice.map((p) => {
              const nat = D.NATIONS[p.origin] || { flag: "🏳️", name: p.origin };
              const clubs = p.clubs.length
                ? p.clubs.map((c) => `<span class="chip">${esc(D.CLUBS[c].short)}</span>`).join("")
                : `<span class="hint">Luar Negeri</span>`;
              const tags = Object.keys(p.tags).map((k) => tagChip[k] ? `<span class="chip ${tagChip[k][0]}">${tagChip[k][1]}</span>` : "").join("");
              return `<tr><td>${nat.flag} <b>${esc(p.name)}</b></td><td>${posName[p.pos]}</td><td>${clubs}</td><td>${tags}</td></tr>`;
            });
          const note = filtered.length > MAX
            ? `<tr><td colspan="4" class="hint">Menampilkan ${MAX} dari ${filtered.length.toLocaleString("id-ID")} pemain. Ketik nama atau pilih klub untuk menyaring.</td></tr>`
            : "";
          $("#dbbody", m).innerHTML = (rows.join("") + note) || `<tr><td colspan="4" class="hint">Tidak ada.</td></tr>`;
        };
        $("#dbq", m).addEventListener("input", draw);
        $("#dbc", m).addEventListener("change", draw);
        draw();
      },
      { wide: true }
    );
  }

  // ---------- Toast ----------
  function toast(html, kind = "") {
    const t = document.createElement("div");
    t.className = "toast " + kind;
    t.innerHTML = html;
    $("#toasts").appendChild(t);
    const all = $$("#toasts .toast");
    if (all.length > 3) all[0].remove();
    setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 300); }, 3200);
  }

  // ---------- Events ----------
  $("#board").addEventListener("click", (e) => {
    const cell = e.target.closest(".cell");
    if (!cell) return;
    const i = +cell.dataset.i;
    if (S.over) return openAnswers(i);
    if (S.board[i]) {
      const p = PLAYERS[S.board[i].pid];
      return toast(`${S.board[i].mark === "O" ? "🔵" : "⚪"} <b>${esc(p.name)}</b> — dipilih oleh ${esc(S.names[S.board[i].mark])}`);
    }
    if (isHumanTurn()) openSearch(i);
  });

  $("#turnbox").addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    if (b.dataset.act === "next") nextRound();
    if (b.dataset.act === "newmatch") nextRound();
    if (b.dataset.act === "reopen") openOnlineModal();
    if (b.dataset.act === "skip") skipTurn();
    if (b.dataset.act === "draw") requestDraw();
    if (b.dataset.act === "giveup") endRound(null, null);
  });

  $("#home-view").addEventListener("click", (e) => {
    const b = e.target.closest("[data-home]");
    if (!b) return;
    const h = b.dataset.home;
    if (h === "online") openOnlineModal();
    if (h === "bot") openSetup("bot");
    if (h === "local") openSetup("local");
    if (h === "daily") {
      leaveOnline();
      S.mode = "daily";
      startMatch();
    }
    if (h === "database") openDatabase();
    if (h === "rules") openRules();
  });

  $("#menu-toggle").addEventListener("click", () => {
    setMobileMenu(!$("#sidebar").classList.contains("open"));
  });

  $(".sidebar").addEventListener("click", (e) => {
    const b = e.target.closest("[data-action]");
    if (!b) return;
    setMobileMenu(false);
    const a = b.dataset.action;
    if (a === "home") return goHome();
    if (a === "new-bot") openSetup("bot");
    if (a === "new-local") openSetup("local");
    if (a === "new-online") openOnlineModal();
    if (a === "new-daily") {
      leaveOnline();
      S.mode = "daily";
      startMatch();
    }
    if (a === "setup") openSetup();
    if (a === "database") openDatabase();
    if (a === "rules") openRules();
    if (a === "newgrid") {
      if (S.view === "home") {
        S.mode = "bot";
        return startMatch();
      }
      if (S.mode === "online") {
        if (!isHost()) return toast("Hanya pembuat room (host) yang bisa mengacak grid baru.", "warn");
        if (!S.onlineConnected) return openOnlineModal();
        if (S.matchOver) startMatch();
        else if (S.over) nextRound();
        else if (S.board.every((v) => !v) || confirm("Acak grid baru untuk berdua? Ronde ini akan diulang.")) {
          S._pendingSync = { toast: "🔀 Host mengacak grid baru untuk ronde ini." };
          newRound();
        }
        return;
      }
      if (S.mode === "daily") {
        S.mode = "bot";
        return startMatch();
      }
      if (S.matchOver) startMatch();
      else if (S.over) nextRound();
      else if (S.board.every((v) => !v)) newRound();
      else if (confirm("Acak grid baru? Ronde yang sedang berjalan akan diulang (skor & nomor ronde tetap).")) newRound();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") ["search", "answers", "rules", "db", "online", "setup"].forEach(closeModal);
  });

  // ---------- Init ----------
  if (S.mode === "online") S.mode = "bot";
  renderHome();
  showView("home");

  // Jika dibuka lewat link undangan (?room=XXXXX), langsung buka tab Gabung Room
  try {
    const inviteRoom = new URLSearchParams(location.search).get("room");
    if (inviteRoom && O) openOnlineModal("join", O.cleanCode(inviteRoom));
  } catch {}
})();
