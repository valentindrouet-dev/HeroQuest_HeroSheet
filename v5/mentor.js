"use strict";
const D = [
    [
      "Barbare",
      "933A29",
      "Frappe brutale",
      "Un guerrier de première ligne qui peut aussi ouvrir la voie aux autres.",
      [
        [
          "Ravageur",
          "Attaquer au contact",
          [
            [
              "Frappe brutale",
              "Après ton attaque au contact, relance jusqu’à 2 dés qui ne montrent pas de crâne.",
            ],
            [
              "Goût du risque",
              "Avant une attaque au contact, ajoute 2 dés. Lance 1 dé de moins à ta prochaine défense de la quête, avec un minimum de 1.",
            ],
            [
              "Coup de grâce",
              "Après ton jet au contact contre un monstre déjà blessé, change jusqu’à 2 échecs en crânes.",
            ],
          ],
        ],
        [
          "Sentinelle",
          "Tenir une porte",
          [
            [
              "Garde haute",
              "Après ton jet de défense, relance jusqu’à 2 dés qui ne montrent pas de bouclier blanc.",
            ],
            [
              "Tenir le seuil",
              "Si tu es sur une case qui touche une porte ouverte, ajoute 2 dés avant de te défendre.",
            ],
            [
              "Inébranlable",
              "Après ta défense, si tu devais perdre au moins 2 PV, réduis cette perte à 1 PV.",
            ],
          ],
        ],
        [
          "Meneur",
          "Aider ses compagnons",
          [
            [
              "Ralliement",
              "Après le jet de déplacement d’un autre héros, ajoute 3 à son résultat.",
            ],
            [
              "Ouverture",
              "Quand un allié attaque un monstre qui t’est adjacent, il peut relancer jusqu’à 3 dés d’attaque ratés.",
            ],
            [
              "Cri de guerre",
              "Au début de ton tour, désigne deux autres héros. Chacun ajoute 1 dé à sa prochaine attaque avec une arme pendant cette quête.",
            ],
          ],
        ],
      ],
      "Frappe brutale → Tenir le seuil → Inébranlable",
      "Tu fiabilises la première attaque puis tu tiens une porte pendant que les autres héros frappent.",
    ],
    [
      "Nain",
      "85521D",
      "Épaule contre épaule",
      "Un spécialiste des pièges qui peut protéger le groupe ou améliorer ses armes.",
      [
        [
          "Sapeur",
          "Déjouer les pièges",
          [
            [
              "Pas prudent",
              "Lorsqu’un piège te blesse, réduis la perte de 1 PV. Applique normalement les autres effets.",
            ],
            [
              "Avertissement",
              "Quand un piège blesse un autre héros dans ta pièce ou ton couloir, préviens 1 PV de dégâts. Les autres effets restent en jeu.",
            ],
            [
              "Réflexe de survie",
              "Quand un piège ou une carte Danger te fait perdre des PV, annule jusqu’à 2 PV de dégâts. Le piège et ses autres effets restent en jeu.",
            ],
          ],
        ],
        [
          "Bastion",
          "Protéger à proximité",
          [
            [
              "Épaule contre épaule",
              "Avant ta défense, si un héros est adjacent, ajoute 2 dés à ton jet.",
            ],
            [
              "Couvrir un allié",
              "Après la défense d’un héros adjacent, transforme un de ses dés ratés en bouclier blanc.",
            ],
            [
              "Mur de fer",
              "Après ton jet de défense, si tu portes un bouclier, change jusqu’à 2 dés ratés en boucliers blancs.",
            ],
          ],
        ],
        [
          "Forgeron",
          "Préparer le matériel",
          [
            [
              "Pierre à aiguiser",
              "Avant une attaque avec une arme, ajoute 1 dé à ton jet ou à celui d’un héros adjacent.",
            ],
            [
              "Rivet de secours",
              "Après un jet de défense de ton choix, le porteur d’un casque peut relancer jusqu’à 3 dés de défense ratés.",
            ],
            [
              "Acier trempé",
              "Au début de la quête, désigne une arme de mêlée du groupe. Après une attaque avec cette arme, son porteur peut changer un dé raté en crâne. ",
            ],
          ],
        ],
      ],
      "Épaule contre épaule → Couvrir un allié → Mur de fer",
      "Équipe le Nain d’un bouclier avant le rang III. Reste au contact du Barbare pour protéger le duo.",
    ],
    [
      "Elfe",
      "226248",
      "Feinte",
      "Une combattante mobile qui peut se spécialiser dans la protection ou le tir.",
      [
        [
          "Duelliste",
          "Combattre à l’épée",
          [
            [
              "Feinte",
              "Après une attaque au contact, si tu n’as obtenu aucun crâne, relance tous les dés de cette attaque.",
            ],
            [
              "Parade",
              "Face à un monstre adjacent, après ta défense, change un dé raté en bouclier blanc si tu tiens une épée.",
            ],
            [
              "Lame solitaire",
              "Avant une attaque au contact, si aucun autre héros n’est adjacent à ta cible, ajoute 2 dés.",
            ],
          ],
        ],
        [
          "Éclaireuse",
          "Se placer et tirer",
          [
            [
              "Pas léger",
              "Après ton jet de déplacement, remplace le plus faible des deux dés rouges par un 6.",
            ],
            [
              "Tir ajusté",
              "Après une attaque à distance avec une arme de jet ou une arbalète, relance jusqu’à 2 dés ratés.",
            ],
            [
              "À l’affût",
              "Avant une attaque à distance avec une arme, ajoute 2 dés si tu renonces à tout déplacement pendant ce tour.",
            ],
          ],
        ],
        [
          "Gardienne",
          "Soigner et soutenir",
          [
            [
              "Baume elfique",
              "À la fin de ton tour, si tu ne vois aucun monstre, rends 1 PV à un autre héros adjacent.",
            ],
            [
              "Herbes médicinales",
              "Après un sort ou une potion qui restaure des PV à un héros, ce héros récupère 1 PV de plus.",
            ],
            [
              "Lien vital",
              "À la fin de ton tour, dépense 1 de tes PV pour en rendre 3 à un autre héros adjacent. Tu dois conserver au moins 1 PV.",
            ],
          ],
        ],
      ],
      "Feinte → Herbes médicinales → Lien vital",
      "Attribue la Terre à l’Elfe. Elle peut se battre dès le départ et soutenir le groupe sans attendre une arbalète.",
    ],
    [
      "Enchanteur",
      "304D85",
      "Présage",
      "Un lanceur de sorts qui agit sur les jets des héros, les soins ou les dégâts reçus.",
      [
        [
          "Pyromancien",
          "Exploiter les sorts de feu",
          [
            [
              "Braise",
              "Après avoir lancé un sort de feu, conserve une braise. Dépense-la avant une attaque avec une arme d’un héros pour ajouter 1 dé.",
            ],
            [
              "Ardeur",
              "Après avoir lancé un sort de feu, tu peux rendre 1 PV à un autre héros que tu vois.",
            ],
            [
              "Incandescence",
              "Juste après avoir lancé un sort de feu, désigne un héros visible. Lors de sa prochaine attaque avec une arme, il peut relancer tous ses dés ratés.",
            ],
          ],
        ],
        [
          "Devin",
          "Corriger les mauvais jets",
          [
            [
              "Présage",
              "Après un jet d’attaque ou de défense d’un héros que tu vois, fais-lui relancer 1 dé de ce jet.",
            ],
            [
              "Chemin tracé",
              "Après le jet de déplacement d’un héros, remplace l’un de ses dés rouges par un 6.",
            ],
            [
              "Destin écrit",
              "Avant le premier tour de la quête, choisis un crâne ou un bouclier blanc. Après un jet d’un héros, remplace un dé par la face choisie. ",
            ],
          ],
        ],
        [
          "Protecteur",
          "Prévenir les blessures",
          [
            [
              "Voile",
              "Avant la défense d’un autre héros que tu vois, ajoute 2 dés à son jet.",
            ],
            [
              "Égide",
              "Quand une attaque te fait perdre des PV, réduis de 1 la perte après ta défense.",
            ],
            [
              "Dernier rempart",
              "Quand une attaque doit faire tomber un autre héros visible à 0 PV, réduis les dégâts juste assez pour lui laisser 1 PV. Tu perds 1 PV et dois rester en vie.",
            ],
          ],
        ],
      ],
      "Présage → Égide → Dernier rempart",
      "Laisse le Barbare ouvrir les portes. Garde une ligne de vue sur lui et reste au-dessus de 1 PV pour le sauver.",
    ],
  ],
  $ = (x) => document.getElementById(x),
  key = "guilde-v2",
  clone = (o) => JSON.parse(JSON.stringify(o)),
  esc = (v) =>
    String(v)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  rom = ["I", "II", "III"],
  pal = ["#8c382a", "#80501e", "#255c48", "#344f7b"];
const icons = {
  camp: "M2 20L12 3 22 20ZM8 20L12 12 16 20M9 2L15 7M15 2L9 7",
  play: "M3 3L8 4 20 16 16 20 4 8ZM14 21L21 14M18 18L22 22M3 21L8 16M16 8L21 3 20 8 17 11M3 14L10 21",
  book: "M12 6Q6 2 2 4V20Q7 18 12 22Q17 18 22 20V4Q17 2 12 6V22",
  undo: "M8 4L2 10 8 16M3 10H15A6 6 0 0 1 15 22H12",
  menu: "M4 5H20M4 12H20M4 19H20",
  guard: "M12 2L21 6 19 16 12 22 5 16 3 6ZM12 6V17M7 10H17",
  star: "M12 1L15 9 23 12 15 15 12 23 9 15 1 12 9 9Z",
  lock: "M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17",
  ok: "M3 12L9 18 21 5",
  flag: "M5 22V3M5 4Q10 1 14 4T22 4V15Q18 17 14 15T5 15",
};
const ic = (k) =>
  `<svg aria-hidden="true" class=icon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[k]}"/></svg>`;
const fresh = () => ({
  version: 2,
  school: 0,
  h: D.map((_, i) => ({
    ...base(i),
    name: "",
    xp: 0,
    g: 0,
    v: 0,
    got: [],
    eq: [null, null, null],
    used: [],
    won: [],
    bought: false,
    notes: "",
  })),
  q: null,
  log: [],
});
let s = fresh(),
  who = 0,
  paths = [0, 1, 0, 1],
  view = 0,
  undos = [],
  timer,
  local = true;
const hero = (i = who) => s.h[i],
  skill = (i, k) => D[i][4][Math.floor(k / 3)][2][k % 3],
  name = (i) => esc(hero(i).name || D[i][0]),
  have = (h, k) => h.got.includes(k),
  same = (k, j) =>
    k !== null && j !== null && Math.floor(k / 3) === Math.floor(j / 3),
  valid = (e) => e[2] === null || same(e[2], e[0]) || same(e[2], e[1]),
  cost = (h) =>
    h.got.length >= 3
      ? [3, 50]
      : [
          [1, 0],
          [3, 0],
          [5, 0],
        ][h.got.length],
  norm = (t) => t.trim().replace(/\s+/g, " ").toLowerCase();
function msg(t) {
  $("toast").textContent = t;
  clearTimeout(timer);
  timer = setTimeout(() => ($("toast").textContent = ""), 3000);
}
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(s));
    local = true;
  } catch {
    local = false;
  }
  $("save").textContent = local
    ? "Sauvegarde locale · cet appareil"
    : "Stockage indisponible · exporte ta partie";
}
function hide() {
  $("modal").close();
}
function change(label, action) {
  undos.push([label, clone(s)]);
  if (undos.length > 24) undos.shift();
  action();
  hide();
  persist();
  render();
  msg(label);
}
function undo() {
  if (!undos.length) return;
  let [l, o] = undos.pop();
  s = o;
  view = 0;
  hide();
  persist();
  render();
  msg("Annulé · " + l);
}
function pop(t, body) {
  $("modal").innerHTML =
    `<div class="row spread"><h2>${t}</h2><button class=x aria-label="Fermer" onclick="hide()">×</button></div>${body}`;
  if (!$("modal").open) $("modal").showModal();
  $("modal").scrollTop = 0;
}
function confirmDo(t, txt, b, fn) {
  pop(
    t,
    `<p>${txt}</p><button class="primary block" id=yes>${b}</button><button class=block onclick="hide()">Retour</button>`,
  );
  $("yes").onclick = fn;
}
function portrait(i) {
  let p = personal(i);
  if (atlas && !p)
    return `<span class="portrait h${i} painting" aria-hidden=true>${art("c" + i + picks[i], "scene")}</span>`;
  return `<span class="portrait h${i}" aria-hidden=true><img alt="" class="${p ? "custom" : ""}" src="${p?.startsWith("data:image/jpeg;base64,") ? esc(p) : "assets/" + i + ".webp"}"></span>`;
}
function reason(h, k) {
  let r = k % 3,
    [xp, g] = cost(h);
  if (s.q) return "En quête";
  if (have(h, k)) return "";
  if (h.got.length < 3 && r !== h.got.length)
    return "Apprendre le rang " + rom[h.got.length] + " d’abord";
  if (r === 2 && !h.got.some((a) => same(a, k) && a % 3 < 2))
    return "Rang I ou II de cette voie requis";
  if (h.bought) return "Après la prochaine quête";
  if (h.xp < xp || h.g < g)
    return (
      [xp + " XP", g ? g + " PO" : ""].filter(Boolean).join(" + ") + " requis"
    );
  return "";
}
function card(i, j, r) {
  let h = hero(i),
    k = j * 3 + r,
    [t, d] = skill(i, k),
    got = have(h, k),
    eq = h.eq[r] === k,
    rec = D[i][5].split(" → ").includes(t),
    [a, b] = cost(h),
    why = reason(h, k);
  return `<article class="card ${eq ? "picked" : ""}"><div class="row spread"><span class=tag>Rang ${rom[r]}</span>${rec ? "<b class=rec>✦ Conseillé</b>" : ""}</div>${art(skillArt(i, k), "artCard")}<h3>${t}</h3><p>${d}</p>${s.q || why ? `<div class=need>${ic(eq ? "ok" : "lock")}${eq ? "Équipé" : got ? "Appris" : why}</div>` : `<button onclick="choose(${k})" class="${got ? (eq ? "on" : "") : "buy"}">${got ? (eq ? ic("ok") + " Équipé · Retirer" : "Équiper") : "Apprendre · " + a + " XP" + (b ? " + 50 PO" : "")}</button>`}</article>`;
}
function advice() {
  let i = who;
  pop(
    "Parcours conseillé",
    `<p>${D[i][6]}</p>` +
      D[i][5]
        .split(" → ")
        .map((t, r) => {
          let j = D[i][4].findIndex((p) => p[2][r][0] === t);
          return `<button class=block onclick="paths[who]=${j};hide();render();document.querySelector('.path').querySelectorAll('article')[${r}].scrollIntoView({block:'center'})">${rom[r]} · ${t} · ${D[i][4][j][0]}</button>`;
        })
        .join(""),
  );
}
function choose(k) {
  let h = hero(),
    r = k % 3,
    known = have(h, k),
    [xp, g] = cost(h),
    [t, d] = skill(who, k);
  if (s.q || reason(h, k)) return;
  let eq = h.eq.slice(),
    remove = eq[r] === k;
  eq[r] = remove ? null : k;
  if (!valid(eq)) {
    pop(
      "Prérequis de maîtrise",
      "<p>Équipe un talent de rang I ou II de cette voie avant sa maîtrise. Si une maîtrise est déjà équipée, retire-la avant de changer son dernier prérequis.</p>",
    );
    return;
  }
  let replaces =
    h.eq[r] !== null && !remove
      ? " Remplace « " + skill(who, h.eq[r])[0] + " » dans la sélection."
      : "";
  function apply() {
    change(t + (remove ? " retiré" : known ? " équipé" : " appris"), () => {
      if (!known) {
        h.xp -= xp;
        h.g -= g;
        h.got.push(k);
        h.bought = true;
      }
      h.eq = eq;
    });
  }
  if (known) apply();
  else
    confirmDo(
      t,
      d +
        "<br><br><b>" +
        xp +
        " XP" +
        (g ? " + " + g + " PO" : "") +
        "</b> pour apprendre et équiper ce talent." +
        replaces +
        " Un achat par héros entre deux quêtes.",
      "Apprendre et équiper",
      apply,
    );
}
function edit(i) {
  let h = hero(i);
  pop(
    D[i][0],
    `<button onclick="photo(${i})">Changer le portrait</button> <button onclick="localStorage.removeItem('portrait-'+who);render();hide()">Par défaut</button><small id=photoInfo>Image carrée, conservée sur cet appareil.</small><form id=editor><label>Nom du héros<input class=field maxlength=24 name=nick placeholder="${D[i][0]}" value="${esc(h.name)}"></label><div class=row>${[
      ["g", "Or (PO)"],
      ["xp", "XP libres"],
      ["v", "Victoires"],
    ]
      .map(
        ([k, l]) =>
          `<label class=grow>${l}<input class=field type=number min=0 max=999999 required name=${k} value="${h[k]}" inputmode=numeric></label>`,
      )
      .join(
        "",
      )}</div><small>Les corrections manuelles ne recalculent pas les XP ni les talents.</small><label>Notes et équipement<textarea class=field rows=3 maxlength=3000 name=notes>${esc(h.notes)}</textarea></label><button class="block primary">Enregistrer</button></form>${s.q ? "" : '<button id=replace class="block danger">Remplacer ce héros</button>'}`,
  );
  $("editor").onsubmit = (e) => {
    e.preventDefault();
    let f = new FormData(e.target);
    change("Fiche enregistrée", () => {
      h.name = f.get("nick").trim();
      h.notes = f.get("notes");
      for (let k of ["g", "xp", "v"]) h[k] = +f.get(k);
    });
  };
  if ($("replace"))
    $("replace").onclick = () =>
      confirmDo(
        "Nouveau personnage",
        "Ce remplacement remet à zéro la fiche de " +
          name(i) +
          ", son or et ses talents. Le journal reste intact.",
        "Remplacer",
        () => change("Héros remplacé", () => (s.h[i] = fresh().h[i])),
      );
}
function start() {
  if (s.q) return;
  let completed = s.log.filter((a) => a.win).map((a) => norm(a.t)),
    next =
      ["L’Épreuve", "Le sauvetage de Sir Ragnar"].find(
        (t) => !completed.includes(norm(t)),
      ) || "";
  pop(
    "Nouvelle quête",
    `<form id=begin><label>Titre ou numéro avec le nom de la boîte<input class=field name=qname required maxlength=90 value="${next}" placeholder="Ex. Base · Quête 3"></label><p class=muted>Garde le même titre si tu rejoues la quête. Seule la première réussite de chaque héros rapporte de l’XP.</p><div class=tag>Participants</div>${s.h.map((h, i) => `<label class=row><input ${h.dead ? "disabled" : "checked"} type=checkbox name=team value=${i}>${name(i)}<small>${h.eq.filter((k) => k !== null).length} / 3 équipés</small></label>`).join("")}<div id=err class=danger></div><button class="block primary">Commencer</button></form>`,
  );
  $("begin").onsubmit = (e) => {
    e.preventDefault();
    let f = new FormData(e.target),
      t = f.get("qname").trim(),
      team = f.getAll("team").map(Number);
    if (team.some((i) => hero(i).dead))
      return ($("err").textContent = "Remplace ou ranime les morts.");
    if (!team.length || !t)
      return ($("err").textContent = "Indique un titre et au moins un héros.");
    change("Quête commencée", () => {
      s.q = { t, team, note: "" };
      s.h.forEach((h) => (h.used = []));
      who = team[0];
      view = 0;
    });
    scrollTo(0, 0);
  };
}
function use(i, k) {
  if (!s.q || !s.q.team.includes(i) || !hero(i).eq.includes(k)) return;
  let h = hero(i),
    used = h.used.includes(k);
  change(
    used ? "Talent rétabli" : "Talent utilisé",
    () => (h.used = used ? h.used.filter((n) => n !== k) : h.used.concat(k)),
  );
}
function note() {
  pop(
    "Effets en attente",
    `<label>Notes effacées à la fin de la quête<textarea id=notes rows=5 maxlength=2000 class=field placeholder="Ex. Barbare, −1 dé à la prochaine défense">${esc(s.q.note)}</textarea></label><button class="block primary" onclick="change('Note enregistrée',()=>s.q.note=$('notes').value)">Enregistrer</button>`,
  );
}
function finish() {
  let { t, team } = s.q;
  pop(
    "Bilan de quête",
    `<p style="overflow-wrap:anywhere">${esc(t)}</p><form id=end><label>Résultat<select class=field id=res><option value=win>Victoire</option><option value=loss>Échec ou abandon</option></select></label><div class="row spread tag"><span>Survivants</span><span>Or gagné</span></div>${team.map((i) => `<div class=row><label class="row grow"><input type=checkbox id=s${i} ${hero(i).hp ? "checked" : ""}><span class=ell>${name(i)}</span></label><span class=accent id=r${i}></span><input type=number class=field inputmode=numeric min=0 max=99999 required value=0 style="width:82px;margin:0" aria-label="Or gagné pour ${name(i)}" id=g${i}></div>`).join("")}<small>Ajoute seulement l’or non encore inscrit. Décoché = mort, fiche conservée sans gain. Coche pour gracier un héros. Les survivants se reposent en ville. Si nécessaire, remplace-le ensuite au camp.</small><button class="block primary">Valider le bilan</button></form>`,
  );
  let win = () => $("res").value === "win",
    alive = (i) => $("s" + i).checked,
    xp = (i) => +(win() && alive(i) && !hero(i).won.includes(norm(t)));
  function update() {
    for (let i of team) {
      $("r" + i).textContent = xp(i)
        ? "+1 XP"
        : win() && alive(i)
          ? "Déjà réussie"
          : "0 XP";
      $("g" + i).disabled = !alive(i);
    }
  }
  update();
  $("end").onchange = update;
  $("end").onsubmit = (e) => {
    e.preventDefault();
    let rows = team.map((i) => ({
      i,
      name: hero(i).name || D[i][0],
      xp: xp(i),
      g: alive(i) ? +$("g" + i).value : 0,
      alive: alive(i),
    }));
    if (win() && !rows.some((a) => a.alive)) {
      return ($("r" + team[0]).textContent = "Aucun survivant");
    }
    change("Bilan enregistré", () => {
      s.log.unshift({ t, win: win(), rows });
      for (let a of rows) {
        let h = hero(a.i);
        h.g += a.g;
        h.xp += a.xp;
        if (a.xp) {
          h.won.push(norm(t));
          h.v++;
        }
      }
      settle(rows, win());
      who = rows.find((a) => a.alive)?.i ?? 0;
      s.q = null;
      view = 0;
    });
    scrollTo(0, 0);
  };
}
function journal() {
  return `<div class="row spread wrap"><h2>Journal de campagne</h2><button onclick="menu()">Sauvegarde</button></div><div class=box>${s.log.length ? s.log.map((a, n) => `<div class=log><span class=tag>${a.win ? "Victoire" : "Échec"} · Partie ${s.log.length - n}</span><h3 style="overflow-wrap:anywhere;margin:8px 0">${esc(a.t)}</h3>${a.rows.map((b) => `<div class="row spread"><span class=ell>${esc(b.name)}</span><span>${b.alive ? "+" + b.xp + " XP · +" + b.g + " PO" : "Non survivant"}</span></div>`).join("")}</div>`).join("") : "Tes bilans apparaîtront ici après la première quête."}</div>`;
}
function rules() {
  pop(
    "Règles de campagne",
    `<p><b>1 XP par héros survivant</b> à sa première victoire sur chaque quête, y compris la quête 0. Un échec ou une répétition ne rapporte rien.</p><p><b>Au camp</b> · Un achat par héros entre deux quêtes. Paie 1, puis 3, puis 5 XP pour les rangs I, II et III. Ensuite, chaque nouvelle variante coûte 3 XP et 50 pièces d’or.</p><p><b>Équipement</b> · Change gratuitement au camp. Un talent par rang. Pour le rang III, garde au moins un des deux premiers rangs dans la même voie.</p><p><b>En quête</b> · Une utilisation par talent sans action supplémentaire. Un seul talent par action, déplacement ou piège pour tout le groupe. Un effet différé compte à l’application du bonus. Aucun dé ne se relance deux fois.</p><p>Un échec en attaque est un dé sans crâne. En défense, c’est un dé sans bouclier blanc. Une cible adjacente est sur une case voisine sans diagonale ni obstacle.</p><p>Résous les modificateurs avant la saisie dans l’appli. Ajuste les PV manuellement, sans dépasser le maximum ni soigner un mort. Ne modifie pas les jets de Zargon.</p><small>Variante maison V1.0, sans synchronisation avec l’application officielle. Le niveau vaut 1 + le nombre de talents appris.</small>`,
  );
}
function menu() {
  pop(
    "Campagne",
    `<button class=block onclick="switchFont()">Police · ${document.documentElement.classList.contains("runes")?"Guilde Rune":"Aspre"}</button><button class=block onclick="themes()">Illustrations</button><button class=block onclick="hide();go(5)">Journal des quêtes</button><button class=block onclick="rules()">Règles XP</button><p>La progression est conservée dans ce navigateur si le stockage local est disponible. Exporte ta campagne pour changer d’appareil ou garder une copie.</p><button class="block primary" onclick="backup()">Exporter la sauvegarde</button><button class=block onclick="$('file').click()">Importer un fichier JSON</button><button class=block onclick="undo()" ${undos.length ? "" : "disabled"}>Annuler la dernière modification</button><button class="block danger" onclick="resetGame()">Nouvelle campagne</button>`,
  );
}
function resetGame() {
  confirmDo(
    "Repartir de zéro",
    "Toutes les fiches et le journal seront remplacés. Pense à exporter la campagne en cours.",
    "Réinitialiser",
    () =>
      change("Nouvelle campagne", () => {
        s = fresh();
        who = 0;
        view = 0;
        paths = [0, 1, 0, 1];
      }),
  );
}
function backup() {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(s)], { type: "application/json" }),
  );
  a.download = "Mentor-" + s.log.length + "-quetes.json";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  hide();
}
function verify(o) {
  let num = (v) => Number.isSafeInteger(v) && v >= 0,
    txt = (v) => typeof v === "string",
    arr = Array.isArray,
    ids = (xs, n) =>
      arr(xs) &&
      new Set(xs).size === xs.length &&
      xs.every((k) => num(k) && k < n);
  return (
    o?.version === 2 &&
    extras(o) &&
    arr(o.h) &&
    o.h.length === 4 &&
    o.h.every(
      (h) =>
        [h.g, h.xp, h.v].every(num) &&
        txt(h.name) &&
        txt(h.notes) &&
        ids(h.got, 9) &&
        arr(h.won) &&
        h.won.every(txt) &&
        typeof h.bought === "boolean" &&
        arr(h.eq) &&
        h.eq.length === 3 &&
        h.eq.every((k, r) => k === null || (have(h, k) && k % 3 === r)) &&
        valid(h.eq) &&
        ids(h.used, 9) &&
        h.used.every((k) => h.eq.includes(k)),
    ) &&
    (o.q === null ||
      (txt(o.q.t) &&
        txt(o.q.note) &&
        ids(o.q.team, 4) &&
        o.q.team.length > 0)) &&
    arr(o.log) &&
    o.log.every(
      (l) =>
        txt(l.t) &&
        typeof l.win === "boolean" &&
        arr(l.rows) &&
        l.rows.every(
          (a) =>
            num(a.xp) &&
            num(a.g) &&
            txt(a.name) &&
            typeof a.alive === "boolean",
        ),
    )
  );
}
$("file").onchange = async (e) => {
  let f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  try {
    let o = JSON.parse(await f.text());
    if (o.version === 1) {
      o.version = 2;
      o.school = 0;
      o.h = o.h.map((h, i) => ({ ...h, ...base(i) }));
    }
    if (!verify(o)) throw Error();
    confirmDo(
      "Importer la campagne",
      o.log.length +
        " partie(s) enregistrée(s). Remplacer la campagne actuelle ?",
      "Importer",
      () =>
        change("Campagne importée", () => {
          s = o;
          who = 0;
          view = 0;
        }),
    );
  } catch {
    pop(
      "Import impossible",
      "<p>Fichier invalide. La campagne actuelle est conservée.</p>",
    );
  }
};
try {
  let data = JSON.parse(localStorage.getItem(key));
  if (data && verify(data)) s = data;
  else if (data) local = false;
} catch {
  local = false;
}
