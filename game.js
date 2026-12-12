(() => {
  "use strict";

  const W = 960, H = 540;
  const COLS = 20, ROWS = 11;
  const CELL = 40;
  const MAP_X = 40, MAP_Y = 40;

  const PATH_CELLS = [
    [1,0],[1,1],[1,2],[1,3],[1,4],[1,5],[1,6],
    [2,6],[3,6],[4,6],[5,6],
    [5,5],[5,4],[5,3],
    [6,3],[7,3],[8,3],
    [8,4],[8,5],[8,6],[8,7],[8,8],[8,9],[8,10],[8,11],[8,12],
    [7,12],[6,12],[5,12],[4,12],
    [4,13],[4,14],[4,15],[4,16],[4,17],[4,18],[4,19]
  ];

  function cellCenter(c, r) {
    return { x: MAP_X + c * CELL + CELL / 2, y: MAP_Y + r * CELL + CELL / 2 };
  }

  const PATH = PATH_CELLS.map(([r, c]) => cellCenter(c, r));
  const PATH_SET = new Set(PATH_CELLS.map(([r, c]) => `${c},${r}`));

  const TOWERS = {
    camera: { id: "camera", name: "Camera-Guy", cost: 90, range: 115, dmg: 14, rate: 1.5, color: "#3b82f6", kind: "bolt", titan: false },
    speaker: { id: "speaker", name: "Speaker-Guy", cost: 150, range: 95, dmg: 10, rate: 0.75, color: "#ef4444", kind: "pulse", aoe: 48, slow: 0.45, titan: false },
    tv: { id: "tv", name: "TV-Guy", cost: 180, range: 130, dmg: 8, rate: 0.85, color: "#a855f7", kind: "beam", slow: 0.5, titan: false },
    clock: { id: "clock", name: "Clock-Guy", cost: 220, range: 105, dmg: 5, rate: 0.55, color: "#f59e0b", kind: "zone", slow: 0.32, titan: false },
    drill: { id: "drill", name: "Drill-Guy", cost: 170, range: 72, dmg: 30, rate: 2.1, color: "#22c55e", kind: "pierce", titan: false },
    titanCamera: { id: "titanCamera", name: "Titan Camera-Guy", cost: 3200, range: 175, dmg: 95, rate: 1.35, color: "#60a5fa", kind: "bolt", titan: true },
    titanSpeaker: { id: "titanSpeaker", name: "Titan Speaker-Guy", cost: 3800, range: 150, dmg: 55, rate: 0.7, color: "#f87171", kind: "pulse", aoe: 70, slow: 0.55, titan: true },
    titanTV: { id: "titanTV", name: "Titan TV-Guy", cost: 4500, range: 190, dmg: 70, rate: 0.8, color: "#c084fc", kind: "beam", slow: 0.6, titan: true },
    titanClock: { id: "titanClock", name: "Titan Clock-Guy", cost: 5000, range: 160, dmg: 40, rate: 0.5, color: "#fbbf24", kind: "zone", slow: 0.25, titan: true },
    titanDrill: { id: "titanDrill", name: "Titan Drill-Guy", cost: 4200, range: 100, dmg: 160, rate: 1.8, color: "#4ade80", kind: "pierce", titan: true }
  };

  const HC_COST_MULT = 1200;

  const ENEMIES = {
    toiletSmall: { name: "Toilet Head", hp: 40, speed: 55, gold: 12, size: 10, flying: false, parasite: false, color: "#c4c4c4" },
    toiletMed: { name: "Large Toilet", hp: 120, speed: 42, gold: 28, size: 14, flying: false, parasite: false, color: "#a8a8a8" },
    toiletFast: { name: "Fast Toilet", hp: 55, speed: 95, gold: 18, size: 9, flying: false, parasite: false, color: "#d1d5db" },
    toiletArmor: { name: "Armor Toilet", hp: 280, speed: 32, gold: 45, size: 16, flying: false, parasite: false, color: "#6b7280", armor: 0.35 },
    toiletFly: { name: "Fly Toilet", hp: 70, speed: 70, gold: 30, size: 11, flying: true, parasite: false, color: "#94a3b8" },
    parasite: { name: "Parasite", hp: 50, speed: 60, gold: 22, size: 8, flying: false, parasite: true, color: "#84cc16" },
    astro: { name: "Astro Head", hp: 500, speed: 48, gold: 80, size: 15, flying: true, parasite: false, color: "#38bdf8", armor: 0.2 },
    mothership: { name: "Astro Mothership", hp: 85000, speed: 18, gold: 50000, size: 36, flying: true, parasite: false, color: "#0ea5e9", armor: 0.25, boss: true }
  };

  function makeCampaignWaves() {
    const waves = [];
    const push = (list) => waves.push(list);
    push([{ type: "toiletSmall", n: 8, gap: 0.7 }]);
    push([{ type: "toiletSmall", n: 10, gap: 0.55 }, { type: "toiletFast", n: 3, gap: 0.8 }]);
    push([{ type: "toiletMed", n: 6, gap: 0.9 }, { type: "toiletSmall", n: 8, gap: 0.5 }]);
    push([{ type: "toiletFast", n: 10, gap: 0.45 }, { type: "parasite", n: 2, gap: 1.2 }]);
    push([{ type: "toiletArmor", n: 4, gap: 1.1 }, { type: "toiletMed", n: 6, gap: 0.7 }]);
    push([{ type: "toiletFly", n: 8, gap: 0.6 }, { type: "toiletSmall", n: 10, gap: 0.4 }]);
    push([{ type: "toiletArmor", n: 6, gap: 0.9 }, { type: "parasite", n: 4, gap: 0.9 }, { type: "toiletFast", n: 8, gap: 0.4 }]);
    push([{ type: "toiletMed", n: 12, gap: 0.5 }, { type: "toiletFly", n: 6, gap: 0.55 }]);
    push([{ type: "astro", n: 4, gap: 1.2 }, { type: "toiletArmor", n: 8, gap: 0.7 }, { type: "parasite", n: 5, gap: 0.8 }]);
    push([{ type: "astro", n: 8, gap: 0.9 }, { type: "toiletFast", n: 15, gap: 0.35 }, { type: "toiletArmor", n: 10, gap: 0.6 }]);
    push([{ type: "astro", n: 12, gap: 0.7 }, { type: "parasite", n: 8, gap: 0.5 }, { type: "toiletArmor", n: 12, gap: 0.5 }]);
    push([{ type: "mothership", n: 1, gap: 1 }, { type: "astro", n: 10, gap: 0.8 }]);
    return waves;
  }

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const el = {
    gold: document.getElementById("gold"),
    lives: document.getElementById("lives"),
    wave: document.getElementById("wave"),
    mode: document.getElementById("mode"),
    timer: document.getElementById("timer"),
    timerWrap: document.getElementById("timer-wrap"),
    shop: document.getElementById("shop"),
    selInfo: document.getElementById("sel-info"),
    btnWave: document.getElementById("btn-wave"),
    btnUpgrade: document.getElementById("btn-upgrade"),
    btnPurge: document.getElementById("btn-purge"),
    btnSell: document.getElementById("btn-sell"),
    menu: document.getElementById("menu"),
    end: document.getElementById("end"),
    endTitle: document.getElementById("end-title"),
    endMsg: document.getElementById("end-msg"),
    banner: document.getElementById("banner")
  };

  let state = null;
  let selectedShop = null;
  let selectedTower = null;
  let lastTs = 0;
  let bannerT = 0;

  function showBanner(msg, t = 2.2) {
    el.banner.textContent = msg;
    el.banner.style.display = "block";
    bannerT = t;
  }

  function costOf(def) {
    if (!state) return def.cost;
    if (state.mode === "hardcore") return Math.floor(def.cost * (def.titan ? HC_COST_MULT : HC_COST_MULT * 0.15));
    return def.cost;
  }

  function upgradeCost(t) {
    const base = costOf(TOWERS[t.type]);
    return Math.floor(base * 0.65 * (t.level + 1));
  }

  function purgeCost(t) {
    return Math.floor(costOf(TOWERS[t.type]) * 0.4 * (t.level + 1));
  }

  function sellValue(t) {
    let spent = costOf(TOWERS[t.type]);
    for (let i = 1; i <= t.level; i++) spent += Math.floor(costOf(TOWERS[t.type]) * 0.65 * i);
    return Math.floor(spent * 0.55);
  }

  function resetState(mode) {
    selectedShop = null;
    selectedTower = null;
    state = {
      mode,
      running: true,
      gold: mode === "hardcore" ? 50000000 : 280,
      lives: mode === "hardcore" ? 30 : 20,
      waveIndex: 0,
      waves: mode === "campaign" ? makeCampaignWaves() : null,
      phase: mode === "hardcore" ? "prep" : "build",
      prepTime: 180,
      towers: [],
      enemies: [],
      projectiles: [],
      particles: [],
      spawnQueue: [],
      spawnTimer: 0,
      waveActive: false,
      won: false,
      lost: false,
      occupied: new Set()
    };
    el.menu.style.display = "none";
    el.end.style.display = "none";
    el.mode.textContent = mode === "hardcore" ? "Hardcore" : "Campanha";
    el.timerWrap.classList.toggle("hidden", mode !== "hardcore");
    buildShop();
    updateHUD();
    if (mode === "hardcore") {
      showBanner("Hardcore: 3 minutos e 50 milhões. Monte a base. Depois vem a Astro Mothership!");
      el.btnWave.disabled = true;
      el.btnWave.textContent = "Aguarde o timer";
    } else {
      showBanner("Campanha: coloque torres e inicie a onda.");
      el.btnWave.disabled = false;
      el.btnWave.textContent = "Próxima onda";
    }
  }

  function buildShop() {
    el.shop.innerHTML = "";
    Object.values(TOWERS).forEach((def) => {
      const b = document.createElement("button");
      b.className = "tower-btn" + (def.titan ? " titan" : "");
      b.dataset.id = def.id;
      b.innerHTML = `<span class="name">${def.name}</span><span class="cost">$${costOf(def).toLocaleString("pt-BR")}</span>`;
      b.onclick = () => {
        selectedShop = def.id;
        selectedTower = null;
        [...el.shop.children].forEach((c) => c.classList.toggle("selected", c.dataset.id === def.id));
        el.selInfo.textContent = `${def.name} — alcance ${def.range} · dano ${def.dmg} · clique no mapa`;
        updateActionButtons();
      };
      el.shop.appendChild(b);
    });
  }

  function updateHUD() {
    if (!state) return;
    el.gold.textContent = state.gold.toLocaleString("pt-BR");
    el.lives.textContent = String(state.lives);
    el.wave.textContent = state.mode === "hardcore"
      ? (state.phase === "prep" ? "Prep" : "Boss")
      : `${Math.min(state.waveIndex + (state.waveActive ? 1 : 0), state.waves.length)}/${state.waves.length}`;
    if (state.mode === "hardcore" && state.phase === "prep") {
      const t = Math.max(0, Math.ceil(state.prepTime));
      el.timer.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
    } else if (state.mode === "hardcore") {
      el.timer.textContent = "LUTA";
    }
  }

  function updateActionButtons() {
    const t = selectedTower != null ? state.towers[selectedTower] : null;
    el.btnUpgrade.disabled = !t || t.level >= 3 || state.gold < upgradeCost(t) || t.infected;
    el.btnSell.disabled = !t;
    el.btnPurge.disabled = !t || !t.infected || state.gold < purgeCost(t);
    if (t) {
      const def = TOWERS[t.type];
      el.selInfo.textContent = `${def.name} Lv${t.level + 1}${t.infected ? " [PARASITA]" : ""} · upgrade $${upgradeCost(t).toLocaleString("pt-BR")} · venda $${sellValue(t).toLocaleString("pt-BR")}`;
    }
  }

  function gridFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * sx;
    const y = (e.clientY - rect.top) * sy;
    const c = Math.floor((x - MAP_X) / CELL);
    const r = Math.floor((y - MAP_Y) / CELL);
    return { x, y, c, r };
  }

  function canBuild(c, r) {
    if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return false;
    if (PATH_SET.has(`${c},${r}`)) return false;
    if (state.occupied.has(`${c},${r}`)) return false;
    return true;
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (!state || !state.running) return;
    const { c, r, x, y } = gridFromEvent(e);
    for (let i = 0; i < state.towers.length; i++) {
      const t = state.towers[i];
      const dx = t.x - x, dy = t.y - y;
      if (dx * dx + dy * dy < 18 * 18) {
        selectedTower = i;
        selectedShop = null;
        [...el.shop.children].forEach((ch) => ch.classList.remove("selected"));
        updateActionButtons();
        return;
      }
    }
    if (!selectedShop) return;
    if (!canBuild(c, r)) { showBanner("Não dá pra construir aqui."); return; }
    const def = TOWERS[selectedShop];
    const cost = costOf(def);
    if (state.gold < cost) { showBanner("Ouro insuficiente."); return; }
    state.gold -= cost;
    const pos = cellCenter(c, r);
    state.towers.push({ type: def.id, x: pos.x, y: pos.y, c, r, level: 0, cd: 0, infected: false, infectTimer: 0 });
    state.occupied.add(`${c},${r}`);
    selectedTower = state.towers.length - 1;
    updateHUD();
    updateActionButtons();
  });

  el.btnUpgrade.onclick = () => {
    if (selectedTower == null) return;
    const t = state.towers[selectedTower];
    if (!t || t.level >= 3 || t.infected) return;
    const cost = upgradeCost(t);
    if (state.gold < cost) return;
    state.gold -= cost;
    t.level++;
    updateHUD();
    updateActionButtons();
  };

  el.btnSell.onclick = () => {
    if (selectedTower == null) return;
    const t = state.towers[selectedTower];
    if (!t) return;
    state.gold += sellValue(t);
    state.occupied.delete(`${t.c},${t.r}`);
    state.towers.splice(selectedTower, 1);
    selectedTower = null;
    updateHUD();
    updateActionButtons();
    el.selInfo.textContent = "Torre vendida.";
  };

  el.btnPurge.onclick = () => {
    if (selectedTower == null) return;
    const t = state.towers[selectedTower];
    if (!t || !t.infected) return;
    const cost = purgeCost(t);
    if (state.gold < cost) return;
    state.gold -= cost;
    t.infected = false;
    t.infectTimer = 0;
    showBanner("Parasita removido!");
    updateHUD();
    updateActionButtons();
  };

  el.btnWave.onclick = () => {
    if (!state || state.mode !== "campaign" || state.waveActive || state.waveIndex >= state.waves.length) return;
    startWave(state.waves[state.waveIndex]);
  };

  document.getElementById("btn-campaign").onclick = () => resetState("campaign");
  document.getElementById("btn-hardcore").onclick = () => resetState("hardcore");
  document.getElementById("btn-again").onclick = () => {
    el.end.style.display = "none";
    el.menu.style.display = "flex";
    state = null;
  };

  function startWave(groups) {
    state.spawnQueue = [];
    groups.forEach((g) => { for (let i = 0; i < g.n; i++) state.spawnQueue.push({ type: g.type, gap: g.gap }); });
    state.spawnTimer = 0.2;
    state.waveActive = true;
    el.btnWave.disabled = true;
    showBanner(`Onda ${state.waveIndex + 1}`);
  }

  function startHardcoreAssault() {
    state.phase = "assault";
    state.spawnQueue = [];
    for (let i = 0; i < 20; i++) state.spawnQueue.push({ type: "astro", gap: 0.55 });
    state.spawnQueue.push({ type: "mothership", gap: 1.5 });
    for (let i = 0; i < 15; i++) state.spawnQueue.push({ type: "astro", gap: 0.7 });
    for (let i = 0; i < 10; i++) state.spawnQueue.push({ type: "parasite", gap: 0.5 });
    state.spawnTimer = 0.3;
    state.waveActive = true;
    showBanner("ASTRO MOTHERSHIP CHEGANDO!");
    el.btnWave.disabled = true;
  }

  function spawnEnemy(type) {
    const def = ENEMIES[type];
    if (!def) return;
    const mult = state.mode === "campaign" ? 1 + state.waveIndex * 0.08 : 1;
    state.enemies.push({
      type, x: PATH[0].x, y: PATH[0].y,
      hp: def.hp * mult, maxHp: def.hp * mult, speed: def.speed,
      gold: Math.floor(def.gold * mult), wp: 0, slow: 1, slowT: 0,
      flying: def.flying, parasite: def.parasite, armor: def.armor || 0,
      size: def.size, color: def.color, boss: !!def.boss, progress: 0
    });
  }

  function dist2(a, b) {
    const dx = a.x - b.x, dy = a.y - b.y;
    return dx * dx + dy * dy;
  }

  function pickTarget(tower, def) {
    let best = null, bestProg = -1;
    const range2 = Math.pow(def.range * (1 + tower.level * 0.12), 2);
    for (const e of state.enemies) {
      if (e.hp <= 0) continue;
      if (e.flying && def.kind === "pierce" && !def.titan) continue;
      if (dist2(tower, e) > range2) continue;
      if (e.progress > bestProg) { bestProg = e.progress; best = e; }
    }
    return best;
  }

  function damageEnemy(e, raw, armorPierce = 0) {
    const mit = Math.max(0, (e.armor || 0) - armorPierce);
    e.hp -= raw * (1 - mit);
    if (e.hp <= 0) {
      state.gold += e.gold;
      if (e.parasite || Math.random() < 0.08) tryInfectNearest(e.x, e.y);
      spawnParticles(e.x, e.y, e.color, e.boss ? 24 : 8);
      e.hp = 0;
      if (e.boss) winGame("Astro Mothership destruída!");
    }
  }

  function tryInfectNearest(x, y) {
    let best = null, bestD = 90 * 90;
    for (const t of state.towers) {
      if (t.infected) continue;
      const d = dist2(t, { x, y });
      if (d < bestD) { bestD = d; best = t; }
    }
    if (best) {
      best.infected = true;
      best.infectTimer = 0;
      showBanner("Torre infectada por parasita! Purgue ou ela drena vidas.");
      updateActionButtons();
    }
  }

  function spawnParticles(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      state.particles.push({ x, y, vx: (Math.random() - 0.5) * 120, vy: (Math.random() - 0.5) * 120, life: 0.35 + Math.random() * 0.35, color });
    }
  }

  function fireTower(tower, def, target) {
    const dmg = def.dmg * (1 + tower.level * 0.35);
    const range = def.range * (1 + tower.level * 0.12);
    if (def.kind === "pulse") {
      const aoe = (def.aoe || 40) * (1 + tower.level * 0.1);
      for (const e of state.enemies) {
        if (e.hp <= 0) continue;
        if (dist2(tower, e) <= aoe * aoe) {
          damageEnemy(e, dmg, 0.1);
          e.slow = Math.min(e.slow, def.slow || 0.5);
          e.slowT = 1.2;
        }
      }
      state.particles.push({ x: tower.x, y: tower.y, vx: 0, vy: 0, life: 0.2, color: def.color, ring: aoe });
      return;
    }
    if (def.kind === "zone") {
      for (const e of state.enemies) {
        if (e.hp <= 0) continue;
        if (dist2(tower, e) <= range * range) {
          damageEnemy(e, dmg * 0.35, 0);
          e.slow = Math.min(e.slow, def.slow || 0.35);
          e.slowT = 0.8;
        }
      }
      return;
    }
    if (def.kind === "beam" || def.kind === "pierce") {
      damageEnemy(target, dmg, def.kind === "pierce" ? 0.25 : 0.05);
      if (def.slow) { target.slow = Math.min(target.slow, def.slow); target.slowT = 1.0; }
      state.projectiles.push({ x: tower.x, y: tower.y, x2: target.x, y2: target.y, life: 0.12, color: def.color, beam: true });
      return;
    }
    const ang = Math.atan2(target.y - tower.y, target.x - tower.x);
    state.projectiles.push({ x: tower.x, y: tower.y, vx: Math.cos(ang) * 320, vy: Math.sin(ang) * 320, life: 1.2, dmg, color: def.color, target });
  }

  function winGame(msg) {
    state.running = false; state.won = true;
    el.endTitle.textContent = "Vitória!"; el.endMsg.textContent = msg; el.end.style.display = "flex";
  }
  function loseGame(msg) {
    state.running = false; state.lost = true;
    el.endTitle.textContent = "Derrota"; el.endMsg.textContent = msg; el.end.style.display = "flex";
  }

  function update(dt) {
    if (!state || !state.running) return;
    if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) el.banner.style.display = "none"; }

    if (state.mode === "hardcore" && state.phase === "prep") {
      state.prepTime -= dt;
      if (state.prepTime <= 0) { state.prepTime = 0; startHardcoreAssault(); }
      updateHUD();
    }

    if (state.waveActive && state.spawnQueue.length) {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        const next = state.spawnQueue.shift();
        spawnEnemy(next.type);
        state.spawnTimer = next.gap;
      }
    }

    for (const e of state.enemies) {
      if (e.hp <= 0) continue;
      if (e.slowT > 0) { e.slowT -= dt; if (e.slowT <= 0) e.slow = 1; }
      const spd = e.speed * e.slow;
      if (e.wp >= PATH.length - 1) {
        e.hp = 0;
        state.lives -= e.boss ? 30 : 1;
        if (state.lives <= 0) { state.lives = 0; loseGame("Os Toilet Heads chegaram na base."); }
        continue;
      }
      const target = PATH[e.wp + 1];
      const dx = target.x - e.x, dy = target.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const step = spd * dt;
      if (step >= dist) { e.x = target.x; e.y = target.y; e.wp++; }
      else { e.x += (dx / dist) * step; e.y += (dy / dist) * step; }
      e.progress = e.wp + 0.5;
    }

    for (const t of state.towers) {
      if (!t.infected) continue;
      t.infectTimer += dt;
      if (t.infectTimer >= 7) {
        t.infectTimer = 0;
        state.lives -= 1;
        showBanner("Parasita drenou 1 vida!");
        if (state.lives <= 0) { state.lives = 0; loseGame("Parasitas destruíram a base."); }
      }
    }

    for (const t of state.towers) {
      if (t.infected) continue;
      const def = TOWERS[t.type];
      const rate = def.rate * (1 + t.level * 0.12);
      t.cd -= dt;
      if (t.cd > 0) continue;
      const target = pickTarget(t, def);
      if (!target) continue;
      fireTower(t, def, target);
      t.cd = 1 / rate;
    }

    for (const p of state.projectiles) {
      p.life -= dt;
      if (p.beam) continue;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.target && p.target.hp > 0 && dist2(p, p.target) < 14 * 14) {
        damageEnemy(p.target, p.dmg, 0);
        p.life = 0;
      }
    }
    state.projectiles = state.projectiles.filter((p) => p.life > 0);
    state.enemies = state.enemies.filter((e) => e.hp > 0);
    for (const p of state.particles) { p.life -= dt; p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt; }
    state.particles = state.particles.filter((p) => p.life > 0);

    if (state.waveActive && state.spawnQueue.length === 0 && state.enemies.length === 0) {
      state.waveActive = false;
      if (state.mode === "campaign") {
        state.waveIndex++;
        state.gold += 40 + state.waveIndex * 15;
        if (state.waveIndex >= state.waves.length) winGame("Todas as ondas foram defendidas!");
        else { el.btnWave.disabled = false; el.btnWave.textContent = "Próxima onda"; showBanner("Onda limpa! Prepare-se."); }
      } else if (state.mode === "hardcore" && state.phase === "assault" && !state.won) {
        winGame("Frota Astro eliminada!");
      }
    }
    updateHUD();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#0b0e16"; ctx.fillRect(0, 0, W, H);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = MAP_X + c * CELL, y = MAP_Y + r * CELL;
        const path = PATH_SET.has(`${c},${r}`);
        ctx.fillStyle = path ? "#2a1f14" : ((c + r) % 2 === 0 ? "#151a24" : "#12161f");
        ctx.fillRect(x, y, CELL, CELL);
      }
    }
    ctx.strokeStyle = "#5c4030"; ctx.lineWidth = 18; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); PATH.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)); ctx.stroke();
    ctx.strokeStyle = "#3d2b20"; ctx.lineWidth = 10;
    ctx.beginPath(); PATH.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)); ctx.stroke();

    const base = PATH[PATH.length - 1];
    ctx.fillStyle = "#22c55e"; ctx.fillRect(base.x - 14, base.y - 14, 28, 28);
    ctx.fillStyle = "#052e16"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center"; ctx.fillText("BASE", base.x, base.y + 3);
    const sp = PATH[0];
    ctx.fillStyle = "#ef4444"; ctx.fillRect(sp.x - 10, sp.y - 10, 20, 20);

    if (!state) return;

    if (selectedTower != null) {
      const t = state.towers[selectedTower];
      if (t) {
        const def = TOWERS[t.type];
        const range = def.range * (1 + t.level * 0.12);
        ctx.beginPath(); ctx.arc(t.x, t.y, range, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(59,130,246,0.35)"; ctx.lineWidth = 2; ctx.stroke();
      }
    }

    for (let i = 0; i < state.towers.length; i++) drawTower(state.towers[i], i === selectedTower);
    for (const e of state.enemies) drawEnemy(e);

    for (const p of state.projectiles) {
      if (p.beam) {
        ctx.strokeStyle = p.color; ctx.globalAlpha = Math.max(0, p.life * 6); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x2, p.y2); ctx.stroke(); ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = p.color; ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
      }
    }
    for (const p of state.particles) {
      if (p.ring) {
        ctx.strokeStyle = p.color; ctx.globalAlpha = Math.max(0, p.life * 3);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.ring * (1 - p.life), 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = p.color; ctx.globalAlpha = Math.max(0, p.life * 2);
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4); ctx.globalAlpha = 1;
      }
    }
  }

  function drawTower(t, selected) {
    const def = TOWERS[t.type];
    const s = def.titan ? 16 : 11;
    ctx.fillStyle = t.infected ? "#3f6212" : "#1f2937";
    ctx.fillRect(t.x - s * 0.45, t.y - 2, s * 0.9, s * 0.9);
    ctx.fillStyle = t.infected ? "#a3e635" : def.color;
    const id = def.id;
    if (id.includes("camera")) {
      ctx.fillRect(t.x - s * 0.5, t.y - s, s, s * 0.7);
      ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(t.x, t.y - s * 0.65, s * 0.22, 0, Math.PI * 2); ctx.fill();
    } else if (id.includes("speaker")) {
      ctx.fillRect(t.x - s * 0.4, t.y - s, s * 0.8, s * 0.75);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(t.x - s * 0.2, t.y - s * 0.85, s * 0.4, s * 0.15);
      ctx.fillRect(t.x - s * 0.25, t.y - s * 0.6, s * 0.5, s * 0.15);
    } else if (id.includes("tv") || id.includes("TV")) {
      ctx.fillRect(t.x - s * 0.55, t.y - s, s * 1.1, s * 0.75);
      ctx.fillStyle = "#0f172a"; ctx.fillRect(t.x - s * 0.4, t.y - s * 0.85, s * 0.8, s * 0.45);
    } else if (id.includes("clock")) {
      ctx.beginPath(); ctx.arc(t.x, t.y - s * 0.55, s * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(t.x, t.y - s * 0.55); ctx.lineTo(t.x, t.y - s * 0.85);
      ctx.moveTo(t.x, t.y - s * 0.55); ctx.lineTo(t.x + s * 0.3, t.y - s * 0.45); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(t.x, t.y - s); ctx.lineTo(t.x + s * 0.45, t.y - s * 0.2); ctx.lineTo(t.x - s * 0.45, t.y - s * 0.2); ctx.closePath(); ctx.fill();
    }
    if (selected) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 1; ctx.strokeRect(t.x - s - 2, t.y - s - 2, s * 2 + 4, s * 2); }
    if (t.level > 0) { ctx.fillStyle = "#fbbf24"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center"; ctx.fillText("+" + t.level, t.x, t.y + s * 1.15); }
    if (t.infected) { ctx.fillStyle = "#a3e635"; ctx.font = "bold 9px monospace"; ctx.fillText("P", t.x, t.y - s - 4); }
  }

  function drawEnemy(e) {
    const s = e.size || (e.boss ? 34 : 12);
    ctx.fillStyle = e.color;
    if (e.boss) {
      ctx.beginPath(); ctx.ellipse(e.x, e.y, s, s * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0284c7"; ctx.beginPath(); ctx.arc(e.x, e.y - 6, s * 0.35, 0, Math.PI * 2); ctx.fill();
    } else if (e.flying) {
      ctx.fillRect(e.x - s * 0.6, e.y - s * 0.3, s * 1.2, s * 0.6);
      ctx.fillStyle = "#1e293b"; ctx.fillRect(e.x - s * 0.3, e.y - s * 0.15, s * 0.6, s * 0.3);
    } else {
      ctx.fillRect(e.x - s * 0.55, e.y - s * 0.1, s * 1.1, s * 0.7);
      ctx.fillStyle = "#e5e7eb"; ctx.fillRect(e.x - s * 0.35, e.y - s * 0.85, s * 0.7, s * 0.75);
      ctx.fillStyle = "#111"; ctx.fillRect(e.x - s * 0.2, e.y - s * 0.6, 3, 3); ctx.fillRect(e.x + s * 0.05, e.y - s * 0.6, 3, 3);
    }
    const pct = Math.max(0, e.hp / e.maxHp);
    ctx.fillStyle = "#000"; ctx.fillRect(e.x - 12, e.y - s - 8, 24, 4);
    ctx.fillStyle = pct > 0.4 ? "#22c55e" : "#ef4444"; ctx.fillRect(e.x - 12, e.y - s - 8, 24 * pct, 4);
  }

  function frame(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;
    if (state && state.running) update(dt);
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
