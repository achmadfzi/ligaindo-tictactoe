/* Definisi kategori (baris/kolom), ikon, dan generator grid bervariasi */
(function () {
  const { CLUBS, NATIONS, REGIONS, players } = window.TTT_DATA;

  // ---------- Ikon ----------
  let jid = 0;
  const SHIRT = "M32 10 L42 6 Q50 14 58 6 L68 10 L92 24 L83 44 L73 39 L73 94 L27 94 L27 39 L17 44 L8 24 Z";

  function jerseySVG(c1, c2, pat = "plain", opt = {}) {
    const id = "jc" + ++jid;
    let ov = "";
    switch (pat) {
      case "stripes":
        ov = [12, 26, 40, 54, 68, 82].map((x) => `<rect x="${x}" y="0" width="7" height="100" fill="${c2}"/>`).join("");
        break;
      case "halves":
        ov = `<rect x="50" y="0" width="50" height="100" fill="${c2}"/>`;
        break;
      case "sleeves":
        ov = `<rect x="0" y="0" width="27" height="100" fill="${c2}"/><rect x="73" y="0" width="27" height="100" fill="${c2}"/>`;
        break;
      case "hoop":
        ov = `<rect x="0" y="46" width="100" height="14" fill="${c2}"/>`;
        break;
      case "sash":
        ov = `<polygon points="30,8 46,8 80,96 64,96" fill="${c2}"/>`;
        break;
    }
    const txt = opt.text
      ? `<text x="50" y="${opt.ty || 74}" text-anchor="middle" font-family="'Bebas Neue', Impact, sans-serif" font-size="${opt.fs || 50}" fill="${opt.tc || "#fff"}">${opt.text}</text>`
      : "";
    return `<svg class="jersey" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${id}"><path d="${SHIRT}"/></clipPath></defs><g clip-path="url(#${id})"><path d="${SHIRT}" fill="${c1}"/>${ov}</g><path d="${SHIRT}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2.5" stroke-linejoin="round"/><path d="M42 6 Q50 14 58 6" fill="none" stroke="${opt.collar || c2}" stroke-width="4"/>${txt}</svg>`;
  }

  function emptyJerseySVG() {
    return `<svg class="jersey ghost" viewBox="0 0 100 100" aria-hidden="true"><path d="${SHIRT}" fill="rgba(0,0,0,.13)"/><text class="plus" x="50" y="62" text-anchor="middle" font-family="Inter, sans-serif" font-weight="700" font-size="30" fill="rgba(255,255,255,.35)">+</text></svg>`;
  }

  const BALL_SVG = `<svg viewBox="0 0 100 100" class="ball" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="#fff" stroke="#1b1060" stroke-width="6"/><polygon points="50,31 68,44 61,65 39,65 32,44" fill="#1b1060"/><polygon points="50,6 62,12 50,20 38,12" fill="#1b1060"/><polygon points="88,36 92,52 84,58 78,44" fill="#1b1060"/><polygon points="12,36 22,44 16,58 8,52" fill="#1b1060"/><polygon points="26,82 38,78 42,90 32,93" fill="#1b1060"/><polygon points="74,82 68,93 58,90 62,78" fill="#1b1060"/><g stroke="#1b1060" stroke-width="3"><line x1="50" y1="31" x2="50" y2="20"/><line x1="68" y1="44" x2="78" y2="44"/><line x1="32" y1="44" x2="22" y2="44"/><line x1="39" y1="65" x2="38" y2="78"/><line x1="61" y1="65" x2="62" y2="78"/></g></svg>`;

  const emoji = (e) => `<span class="emoji">${e}</span>`;

  const eraBadge = (top, bot, bg) =>
    `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="8" y="14" width="84" height="72" rx="14" fill="${bg}" stroke="rgba(255,255,255,.35)" stroke-width="4"/><text x="50" y="45" text-anchor="middle" font-family="'Bebas Neue', Impact, sans-serif" font-size="22" fill="#c6f432">${top}</text><text x="50" y="74" text-anchor="middle" font-family="'Bebas Neue', Impact, sans-serif" font-size="25" fill="#fff">${bot}</text></svg>`;

  const teammateBadge = (num, bg1, bg2) =>
    `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="${bg1}" stroke="#fff" stroke-width="4"/><path d="M20 84 Q50 56 80 84" fill="${bg2}" opacity=".85"/><circle cx="50" cy="34" r="14" fill="#f3c9a0"/><path d="M36 31 Q50 18 64 31 Q62 21 50 19 Q38 21 36 31 Z" fill="#1f1f1f"/><text x="50" y="82" text-anchor="middle" font-family="'Bebas Neue', Impact, sans-serif" font-size="27" fill="#fff" stroke="rgba(0,0,0,.4)" stroke-width="1">#${num}</text></svg>`;

  const coachBadge = (init, bg1, bg2) =>
    `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="${bg1}" stroke="#c6f432" stroke-width="4"/><path d="M22 86 L38 58 L50 68 L62 58 L78 86 Z" fill="${bg2}"/><polygon points="46,60 54,60 52,78 48,78" fill="#c6f432"/><circle cx="50" cy="35" r="14" fill="#f3c9a0"/><path d="M36 32 Q50 19 64 32 Q60 22 50 21 Q40 22 36 32 Z" fill="#444"/><text x="50" y="90" text-anchor="middle" font-family="'Bebas Neue', Impact, sans-serif" font-size="18" fill="#fff" letter-spacing="1">${init}</text></svg>`;

  // ---------- Kategori ----------
  const cats = [];

  for (const [id, c] of Object.entries(CLUBS)) {
    cats.push({
      id: "club:" + id,
      type: "club",
      label: c.short,
      name: c.name,
      desc: c.note ? `<b>${c.name}</b>: ${c.note}.` : null,
      icon: () => jerseySVG(c.c1, c.c2, c.pat),
      test: (p) => p.clubs.includes(id),
    });
  }

  const NATION_LABELS = {
    BRA: "BRASIL",
    CMR: "KAMERUN",
    ARG: "ARGENTINA",
    KOR: "KORSEL",
    LBR: "LIBERIA",
    NED: "BELANDA",
    AUS: "AUSTRALIA",
    NGA: "NIGERIA",
    JPN: "JEPANG",
    SRB: "SERBIA",
    CHL: "CHILE",
    PAR: "PARAGUAY",
    MNE: "MONTENEGRO",
    ESP: "SPANYOL",
    POR: "PORTUGAL",
    FRA: "PRANCIS",
    ENG: "INGGRIS",
    ITA: "ITALIA",
    CRO: "KROASIA",
    MLI: "MALI",
    URY: "URUGUAY",
    CIV: "P. GADING",
    PHI: "FILIPINA",
    SGP: "SINGAPURA",
    GHA: "GHANA",
    COL: "KOLOMBIA",
    BIH: "BOSNIA",
    MKD: "MAKEDONIA U.",
    LBN: "LEBANON",
    UZB: "UZBEKISTAN",
  };
  Object.entries(NATION_LABELS).forEach(([code, label]) => {
    const n = NATIONS[code];
    if (!n) return;
    cats.push({
      id: "nat:" + code,
      type: "nation",
      label,
      name: n.name,
      desc: `<b>${n.name}</b>: pemain yang berasal dari ${n.name}, termasuk yang kemudian dinaturalisasi.`,
      icon: () => emoji(n.flag),
      test: (p) => p.origin === code,
    });
  });

  for (const [id, r] of Object.entries(REGIONS)) {
    cats.push({
      id: "reg:" + id,
      type: "nation",
      label: r.short,
      name: r.name,
      desc: `<b>${r.name}</b>: pemain asal kawasan ${r.name} (berdasarkan negara asal).`,
      icon: () => emoji(r.icon),
      test: (p) => r.codes.includes(p.origin),
    });
  }
  const ASEAN_CODES = ["SGP", "MAS", "THA", "PHI", "MMR", "VNM", "TLS", "KHM", "LAO", "BRN"];
  cats.push({
    id: "reg:ASEAN",
    type: "nation",
    label: "ASEAN (ASING)",
    name: "ASEAN (luar Indonesia)",
    desc: "<b>ASEAN (Asing)</b>: pemain asal negara Asia Tenggara di luar Indonesia (Singapura, Malaysia, Thailand, Filipina, Timor Leste, dll.).",
    icon: () => emoji("🌴"),
    test: (p) => ASEAN_CODES.includes(p.origin),
  });

  const feats = [
    { k: "J", label: "JUARA LIGA", icon: () => emoji("🏆"), desc: "<b>Juara Liga</b>: pernah masuk skuad tim juara kasta tertinggi Liga Indonesia (Liga Indonesia, ISL, Liga 1 / Super League)." },
    { k: "S", label: "TOP SKOR LIGA", icon: () => emoji("👟"), desc: "<b>Top Skor Liga</b>: pernah menjadi pencetak gol terbanyak dalam satu musim kasta tertinggi Liga Indonesia." },
    { k: "T", label: "TIMNAS INDONESIA", icon: () => jerseySVG("#d50000", "#ffffff", "plain", { text: "🦅", fs: 34, ty: 68 }), desc: "<b>Timnas Indonesia</b>: pernah membela Timnas Indonesia senior." },
    { k: "N", label: "NATURALISASI", icon: () => emoji("🛂"), desc: "<b>Naturalisasi</b>: pemain kelahiran/asal luar negeri yang memperoleh kewarganegaraan Indonesia melalui naturalisasi." },
    { k: "A", label: "KARIER LUAR NEGERI", icon: () => emoji("✈️"), desc: "<b>Karier Luar Negeri</b>: pemain Indonesia yang pernah bermain untuk klub di luar negeri." },
    { k: "M", label: "MARQUEE PLAYER", icon: () => emoji("⭐"), desc: "<b>Marquee Player</b>: bintang dunia / eks pemain top Eropa & Piala Dunia yang pernah merumput di Indonesia." },
    { k: "P", label: "PUTRA PAPUA", icon: () => emoji("🦚"), desc: "<b>Putra Papua</b>: pemain kelahiran tanah Papua." },
  ];
  feats.forEach((f) =>
    cats.push({ id: "feat:" + f.k, type: "feat", label: f.label, name: f.label, desc: f.desc, icon: f.icon, test: (p) => !!p.tags[f.k] })
  );
  cats.push({
    id: "feat:ASING",
    type: "feat",
    label: "PEMAIN ASING",
    name: "Pemain Asing",
    desc: "<b>Pemain Asing</b>: pemain berkewarganegaraan asing (bukan naturalisasi) yang pernah bermain di Liga Indonesia.",
    icon: () => emoji("🌐"),
    test: (p) => p.origin !== "IDN" && !p.tags.N,
  });
  cats.push({
    id: "feat:KELANA",
    type: "feat",
    label: "KELANA 4+ KLUB",
    name: "Kelana 4+ Klub",
    desc: "<b>Kelana 4+ Klub</b>: pemain yang pernah membela minimal 4 klub berbeda di daftar kasta tertinggi Liga Indonesia.",
    icon: () => emoji("🧳"),
    test: (p) => p.clubs.length >= 4,
  });
  cats.push({
    id: "feat:PETUALANG",
    type: "feat",
    label: "PETUALANG 5+ KLUB",
    name: "Petualang 5+ Klub",
    desc: "<b>Petualang 5+ Klub</b>: pemain yang pernah membela minimal 5 klub berbeda di kasta tertinggi Liga Indonesia.",
    icon: () => emoji("🧭"),
    test: (p) => p.clubs.length >= 5,
  });

  // Kategori Wilayah Klub Indonesia (mencakup semua 42 klub!)
  const CLUB_REGIONS = [
    ["JATIM", "KLUB JAWA TIMUR", "🌋", ["arema", "persebaya", "persik", "persela", "madura", "petrokimia", "deltras", "persema"], "Arema, Persebaya, Persik, Persela, Madura United, Deltras, Persema, atau Petrokimia Putra"],
    ["SUMATERA", "KLUB SUMATERA", "🐅", ["sriwijaya", "semenpadang", "psms", "psps", "persiraja", "badaklampung"], "Sriwijaya FC, Semen Padang, PSMS Medan, PSPS Pekanbaru, Persiraja, atau Badak Lampung"],
    ["KALIMANTAN", "KLUB KALIMANTAN", "🌴", ["borneo", "barito", "mitra", "persiba", "persisam", "kalteng"], "Borneo FC, Barito Putera, Mitra Kukar, Persiba Balikpapan, Persisam, atau Kalteng Putra"],
    ["TIMUR", "KLUB IND. TIMUR", "🌅", ["psm", "persipura", "bali", "malut", "persiwa", "persidafon", "psbs"], "PSM Makassar, Persipura, Bali United, Malut United, Persiwa, Persidafon, atau PSBS Biak"],
    ["JATENG", "KLUB JATENG/DIY", "🏛️", ["psis", "pss", "persis", "psim", "persijap"], "PSIS Semarang, PSS Sleman, Persis Solo, PSIM Yogyakarta, atau Persijap Jepara"],
  ];
  const CLUB_REG_MAP = Object.fromEntries(CLUB_REGIONS.map(([k, , , list]) => [k, list]));
  CLUB_REGIONS.forEach(([k, label, ic, list, descClubs]) =>
    cats.push({
      id: "creg:" + k,
      type: "clubreg",
      label,
      name: label,
      desc: `<b>${label}</b>: pernah membela salah satu dari ${descClubs}.`,
      icon: () => emoji(ic),
      test: (p) => p.clubs.some((c) => list.includes(c)),
    })
  );

  // Kategori "Rekan Setim" (seperti PLAYED WITH ... di Footy Tiki-Taka-Toe)
  [
    ["W_BEPE", "REKAN SETIM BEPE", "20", "#e8471d", "#9a2a0d", "<b>Rekan Setim Bepe</b>: pernah satu klub pada musim yang sama dengan Bambang Pamungkas (Persija / Pelita Bandung Raya) atau satu era di Timnas Indonesia (1999–2012)."],
    ["W_BOAZ", "REKAN SETIM BOAZ", "86", "#d71920", "#111111", "<b>Rekan Setim Boaz</b>: pernah satu klub pada musim yang sama dengan Boaz Solossa (Persipura / Borneo / PSS) atau satu era di Timnas Indonesia (2004–2018)."],
    ["W_LOCO", "REKAN SETIM EL LOCO", "10", "#1e3a8a", "#112255", "<b>Rekan Setim El Loco</b>: pernah satu klub pada musim yang sama dengan Cristian Gonzales (PSM, Persik, Persib, Arema, Madura, PSS) atau Timnas Indonesia (2010–2015)."],
    ["W_KLOK", "REKAN SETIM KLOK", "23", "#1546b3", "#0b2766", "<b>Rekan Setim Marc Klok</b>: pernah satu klub pada musim yang sama dengan Marc Klok (PSM, Persija, Persib) atau Timnas Indonesia (2022–2025)."],
  ].forEach(([k, label, num, c1, c2, desc]) =>
    cats.push({
      id: "tm:" + k,
      type: "teammate",
      label,
      name: label,
      desc,
      icon: () => teammateBadge(num, c1, c2),
      test: (p) => !!p.tags[k],
    })
  );

  // Kategori "Dilatih ..." (seperti MANAGED BY MOURINHO di Footy Tiki-Taka-Toe)
  [
    ["C_STY", "DILATIH STY", "STY", "#991b1b", "#1f2937", "<b>Dilatih Shin Tae-yong</b>: pemain yang pernah ditangani Shin Tae-yong di Timnas Indonesia senior (2020–2025)."],
    ["C_TECO", "DILATIH TECO", "TECO", "#b91c1c", "#111827", "<b>Dilatih Stefano Cugurra (Teco)</b>: pernah dilatih Teco di Persija Jakarta (2017–2018) atau Bali United (2019–2025)."],
    ["C_HODAK", "DILATIH HODAK", "BH", "#1d4ed8", "#0f172a", "<b>Dilatih Bojan Hodak</b>: pernah dilatih Bojan Hodak di PSM Makassar (2020) atau Persib Bandung (2023–2026)."],
    ["C_RD", "DILATIH RD", "RD", "#854d0e", "#1e293b", "<b>Dilatih Rahmad Darmawan</b>: pernah dilatih Coach RD di Persikota, Persipura, Sriwijaya, Persija, Pelita Jaya, Arema, Persebaya, Mitra Kukar, Madura Utd, RANS, atau Barito Putera."],
    ["C_JACKSEN", "DILATIH JACKSEN", "JFT", "#166534", "#111827", "<b>Dilatih Jacksen F. Tiago</b>: pernah dilatih Coach Jacksen di Persebaya, Persita, Persik, Persipura, Barito Putera, atau Persis Solo."],
  ].forEach(([k, label, init, c1, c2, desc]) =>
    cats.push({
      id: "coach:" + k,
      type: "coach",
      label,
      name: label,
      desc,
      icon: () => coachBadge(init, c1, c2),
      test: (p) => !!p.tags[k],
    })
  );

  [
    ["E1", "ERA 1995–2007", "LIGINA", "95–07", "#1e3a8a", "<b>Era 1995–2007</b>: pernah berkompetisi di kasta tertinggi era Liga Indonesia / Divisi Utama (1995–2007)."],
    ["E2", "ERA 2008–2015", "ERA ISL", "08–15", "#7c2d12", "<b>Era 2008–2015</b>: pernah berkompetisi di kasta tertinggi era ISL / IPL (2008–2015)."],
    ["E3", "ERA 2017–2026", "LIGA 1", "17–26", "#14532d", "<b>Era 2017–2026</b>: pernah berkompetisi di kasta tertinggi era Liga 1 / Super League (2017–2026)."],
  ].forEach(([k, label, top, bot, bg, desc]) =>
    cats.push({ id: "era:" + k, type: "era", label, name: label, desc, icon: () => eraBadge(top, bot, bg), test: (p) => !!p.tags[k] })
  );

  [
    ["GK", "KIPER", "🧤"],
    ["DF", "BEK", "🛡️"],
    ["MF", "GELANDANG", "🎯"],
    ["FW", "PENYERANG", "⚽"],
  ].forEach(([code, label, ic]) =>
    cats.push({ id: "pos:" + code, type: "pos", label, name: label, desc: `<b>${label[0] + label.slice(1).toLowerCase()}</b>: posisi utama pemain.`, icon: () => emoji(ic), test: (p) => p.pos === code })
  );

  // hanya kategori dengan cukup pemain
  const active = cats.filter((c) => players.filter(c.test).length >= 5);
  active.forEach((c, i) => {
    c.idx = i;
    c.total = players.filter(c.test).length;
  });

  // matriks jumlah jawaban untuk setiap pasangan kategori
  const M = active.map((a) => active.map((b) => players.filter((p) => a.test(p) && b.test(p)).length));

  function compatible(a, b) {
    if (a === b) return false;
    if (a.type === b.type && (a.type === "nation" || a.type === "pos" || a.type === "era" || a.type === "teammate" || a.type === "coach" || a.type === "clubreg")) return false;
    const ids = [a.id, b.id];
    if (ids.includes("feat:KELANA") && ids.includes("feat:PETUALANG")) return false;
    if (ids.includes("feat:ASING") && (a.type === "nation" || b.type === "nation" || ids.includes("feat:N") || ids.includes("feat:P") || ids.includes("feat:A") || ids.includes("feat:T"))) return false;
    if (ids.includes("feat:P") && (a.type === "nation" || b.type === "nation" || ids.includes("feat:N"))) return false;
    if (ids.includes("feat:A") && (a.type === "nation" || b.type === "nation")) return false;
    // Jangan pasangkan klub dengan wilayah klubnya sendiri (mis. AREMA × KLUB JAWA TIMUR)
    if (a.type === "club" && b.type === "clubreg" && CLUB_REG_MAP[b.id.slice(5)].includes(a.id.slice(5))) return false;
    if (b.type === "club" && a.type === "clubreg" && CLUB_REG_MAP[a.id.slice(5)].includes(b.id.slice(5))) return false;
    return true;
  }

  // PRNG deterministik (untuk Tantangan Harian)
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // Gaya variasi grid:
  // Bobot disetel merata agar semua 100+ kategori bergantian muncul secara seimbang.
  const STYLES = {
    mixed:   { minClub: 1, maxClub: 4, weights: { club: 1.4, clubreg: 1.3, nation: 1.5, feat: 1.25, teammate: 0.4, coach: 0.55, era: 0.55, pos: 0.45 } },
    nonclub: { minClub: 0, maxClub: 1, weights: { club: 0.3, clubreg: 1.6, nation: 1.8, feat: 1.6, teammate: 0.65, coach: 0.85, era: 0.8, pos: 0.6 } },
    clubs:   { minClub: 5, maxClub: 6, weights: { club: 8.0, clubreg: 0.8, nation: 0.6, feat: 0.5, teammate: 0.2, coach: 0.25, era: 0.3, pos: 0.2 } },
  };

  // Memori anti-ulang agar 3 ronde dalam 1 babak selalu terasa segar dan tidak mengulang kategori yang sama
  const recentQueue = [];
  const MAX_RECENT = 15;

  function pickWeighted(pool, n, rng, W, recentSet) {
    const res = [];
    const p = pool.slice();
    while (res.length < n && p.length) {
      const weightOf = (c) => {
        let w = W[c.type] || 1;
        // Sedikit turunkan bobot kategori sangat luas agar kategori spesifik (negara, klub wilayah, prestasi) makin sering muncul
        if (c.id === "era:E3" || c.id === "feat:ASING" || c.id === "pos:FW") w *= 0.6;
        if (recentSet && recentSet.has(c.id)) w *= 0.1;
        return w;
      };
      const tot = p.reduce((s, c) => s + weightOf(c), 0);
      let r = rng() * tot;
      let k = 0;
      for (; k < p.length; k++) {
        r -= weightOf(p[k]);
        if (r <= 0) break;
      }
      res.push(p.splice(Math.min(k, p.length - 1), 1)[0]);
    }
    return res;
  }

  function generateGrid(min = 2, seedStr = null, style = "mixed") {
    const cfg = STYLES[style] || STYLES.mixed;
    const rng = seedStr ? mulberry32(hashStr(String(seedStr))) : Math.random;
    const recentSet = seedStr ? null : new Set(recentQueue);
    let best = null;
    let bestScore = -Infinity;
    for (let i = 0; i < 6; i++) {
      const g = generateOne(min, rng, cfg, recentSet);
      const all = g.rows.concat(g.cols);
      const repeats = recentSet ? all.filter((c) => recentSet.has(c.id)).length : 0;
      const score = -repeats * 4 + rng() * 3;
      if (score > bestScore) {
        bestScore = score;
        best = g;
      }
    }
    if (!seedStr && best) {
      for (const c of best.rows.concat(best.cols)) {
        recentQueue.push(c.id);
        if (recentQueue.length > MAX_RECENT) recentQueue.shift();
      }
    }
    return best;
  }

  function generateOne(min, rng, cfg, recentSet) {
    const W = cfg.weights;
    for (let m = min; m >= 1; m--) {
      for (let a = 0; a < 9000; a++) {
        const rows = pickWeighted(active, 3, rng, W, recentSet);
        const cand = active.filter((c) => !rows.includes(c) && rows.every((r) => compatible(r, c) && M[r.idx][c.idx] >= m));
        if (cand.length < 3) continue;
        const cols = pickWeighted(cand, 3, rng, W, recentSet);
        const all = rows.concat(cols);
        const count = (t) => all.filter((c) => c.type === t).length;
        const clubs = count("club");
        if (clubs < cfg.minClub || clubs > cfg.maxClub) continue;
        if (count("pos") > 1 || count("era") > 1 || count("teammate") > 1 || count("coach") > 1 || count("clubreg") > 1 || count("nation") > 2 || count("feat") > 3) continue;
        // Hindari negara & benuanya sendiri muncul bersamaan di grid (mis. BELANDA & EROPA)
        const natsOnGrid = all.filter((c) => c.id.startsWith("nat:")).map((c) => c.id.slice(4));
        const regsOnGrid = all.filter((c) => c.id.startsWith("reg:")).map((c) => c.id.slice(4));
        if (natsOnGrid.some((nc) => regsOnGrid.some((rg) => (rg === "ASEAN" ? ASEAN_CODES : REGIONS[rg].codes).includes(nc)))) continue;
        // Hindari klub & wilayah klubnya muncul bersamaan di sisi yang sama juga
        const clubsOnGrid = all.filter((c) => c.type === "club").map((c) => c.id.slice(5));
        const cregsOnGrid = all.filter((c) => c.type === "clubreg").map((c) => c.id.slice(5));
        if (clubsOnGrid.some((cl) => cregsOnGrid.some((cr) => CLUB_REG_MAP[cr].includes(cl)))) continue;
        // Hindari KELANA 4+ & PETUALANG 5+ bersamaan di 1 grid
        if (all.some((c) => c.id === "feat:KELANA") && all.some((c) => c.id === "feat:PETUALANG")) continue;
        // Hindari 2 kategori berjenis sama di 1 sisi kecuali klub
        const dupAxis = (arr) => {
          const seen = {};
          for (const c of arr) {
            if (c.type === "club") continue;
            seen[c.type] = (seen[c.type] || 0) + 1;
            if (seen[c.type] > 2) return true;
          }
          return false;
        };
        if (dupAxis(rows) || dupAxis(cols)) continue;
        return rng() < 0.5 ? { rows, cols } : { rows: cols, cols: rows };
      }
    }
    // Fallback longgar jika syarat sangat ketat
    for (let a = 0; a < 5000; a++) {
      const rows = pickWeighted(active, 3, rng, W, null);
      const cand = active.filter((c) => !rows.includes(c) && rows.every((r) => compatible(r, c) && M[r.idx][c.idx] >= 1));
      if (cand.length < 3) continue;
      const cols = pickWeighted(cand, 3, rng, W, null);
      return { rows, cols };
    }
    throw new Error("Gagal membuat grid");
  }

  const byId = Object.fromEntries(active.map((c) => [c.id, c]));
  window.TTT_CATS = { all: active, byId, generateGrid, jerseySVG, emptyJerseySVG, BALL_SVG, matrix: M };
})();
