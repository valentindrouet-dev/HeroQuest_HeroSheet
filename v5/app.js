"use strict";
Object.assign(icons, {
  steps:
    "M4 13Q1 3 6 3T9 13ZM5 16H10V19Q6 23 5 16M14 10Q11 1 17 1T20 10ZM14 13H19Q18 20 14 16Z",
  bag: "M4 20V9Q4 6 8 6H16Q20 6 20 9V20ZM9 6V3H15V6M4 12H20M12 11V15",
  city: "M3 21V4H6V7H9V4H15V7H18V4H21V21ZM9 21V16A3 3 0 0 1 15 16V21",
  pen: "M4 20L5 15 17 3 21 7 9 19ZM14 6L18 10",
});
const btn = (t, a, c = "", off = false) =>
  `<button class="${c}" onclick="${esc(a)}" ${off ? "disabled" : ""}>${t}</button>`;
const row = (a, b) =>
  `<div class="row spread line"><div class=grow>${a}</div>${b}</div>`;
const active = () => s.q?.team.includes(who) && !hero().dead;
function go(v) {
  view = v;
  render();
  scrollTo(0, 0);
}
function selectHero(i) {
  who = (i + 4) % 4;
  go(view === 5 ? 0 : view);
}
let point;
document.addEventListener(
  "touchstart",
  (e) => {
    point = e.touches.length === 1 && !$("modal").open ? e.touches[0] : null;
  },
  { passive: true },
);
document.addEventListener("touchend", (e) => {
  if (!point || $("modal").open) return;
  let t = e.changedTouches[0],
    x = t.clientX - point.clientX,
    y = t.clientY - point.clientY;
  point = null;
  if (Math.abs(x) > Math.max(58, 2 * Math.abs(y)))
    selectHero(who + (x < 0 ? 1 : -1));
});
function render() {
  let h = hero(),
    i = who;
  document.body.dataset.view = view;
  document.body.classList.toggle("hq", !!atlas);
  $("head").innerHTML =
    `<div class="row spread top">${atlas ? art("s" + i, "sigil") : '<img width=34 src="assets/180.png">'}<div class=grow><b>La Guilde</b><small>${s.q ? esc(s.q.t) : "En ville · Entre deux quêtes"}</small></div>${btn(ic("undo") + "<span class=sr>Annuler</span>", "undo()", "", !undos.length)}${btn(ic("menu") + "<span class=sr>Campagne</span>", "menu()")}</div><div class=team>${s.h.map((m, n) => btn(portrait(n) + "<small>" + name(n) + "</small><b>" + (m.dead ? "Mort" : "♥ " + m.hp + "/" + life[n]) + "</b>", "selectHero(" + n + ")", n === i ? "sel" : "")).join("")}</div>`;
  $("nav").innerHTML = [
    "Héros",
    "Sac",
    "Sorts",
    "Talents",
    s.q ? "Quête" : "Ville",
  ]
    .map((l, n) =>
      btn(
        ic(["guard", "bag", "book", "star", s.q ? "flag" : "city"][n]) + l,
        "go(" + n + ")",
        view === n ? "sel" : "",
      ),
    )
    .join("");
  $("app").innerHTML =
    (view < 5
      ? `<div class="title"><div class=identity><span class=tag>◆ Niveau ${1 + h.got.length}${s.q && !active() ? " · Absent" : ""}</span><h1>${name(i)}</h1>${h.name ? "<strong>" + D[i][0] + "</strong>" : ""}${btn(ic("pen") + " Modifier", "edit(who)")}</div>${portrait(i)}</div>`
      : "") + [sheet, inventory, magic, tree, town, journal][view](h, i);
}
function stat(h, k, m, label) {
  return `<div class="meter ${k}"><div class="row spread"><strong>${label}</strong><b>${h[k]} / ${m}</b></div><div class=track style="--max:${m}"><i style="width:${(100 * h[k]) / m}%"></i></div><div class=row>${[-1, 1].map((n) => btn(n > 0 ? "+" : "−", `adjust('${k}',${n})`, "grow", h.dead || h[k] + n < 0 || h[k] + n > m)).join("")}</div></div>`;
}
function adjust(k, n) {
  change(n > 0 ? "Point récupéré" : "Point perdu", () => (hero()[k] += n));
}
function combat(h) {
  let gear = h.wear.map((k) => items[k]),
    w = gear.find((x) => x[2] === "Main"),
    d = gear.reduce(
      (a, x) => a + (["Tête", "Bras", "Corps"].includes(x[2]) ? x[3] : 0),
      2,
    );
  return (
    `<div class=dice>${[
      ["Attaque", w?.[3] || 1],
      ["Défense", d],
      ["Mouvement", h.wear.includes(10) ? 1 : 2],
    ]
      .map(
        ([l, n]) =>
          `<div>${ic(["play", "guard", "steps"][["Attaque", "Défense", "Mouvement"].indexOf(l)])}<small>${l}</small><b>${n} ${n === 1 ? "dé" : "dés"}</b></div>`,
      )
      .join("")}</div>` +
    row(
      (w?.[0] || "À mains nues") +
        "<small>" +
        (w?.[4] || "Corps à corps") +
        "</small>",
      btn("Équipement", "go(1)"),
    )
  );
}
function sheet(h, i) {
  return (
    `<section class=paper><div class=row>${stat(h, "hp", life[i], "Corps")}${stat(h, "mp", mind[i], "Esprit")}</div>${combat(h)}</section>` +
    `<div class=purse>${btn("◆ " + h.g + " PO", "edit(who)")}${btn("✦ " + h.xp + " XP libres", "go(3)")}</div>` +
    (h.dead
      ? "<p>Mort au combat. Remplace ce héros via Modifier ou accorde-lui une grâce en ville.</p>"
      : "") +
    (!s.q
      ? btn("Partir en quête", "start()", "primary block") +
        btn("Repos et armurerie", "go(4)", "block")
      : btn("Effets en attente", "note()", "block")) +
    "<h2>Talents préparés</h2>" +
    powers(h, i) +
    (h.notes ? "<p>" + esc(h.notes) + "</p>" : "")
  );
}
function powers(h, i) {
  return h.eq.every((x) => x === null)
    ? btn("Choisir une voie", "go(3)", "block")
    : h.eq
        .map((k) =>
          k === null
            ? ""
            : row(
                art(skillArt(i, k)) +
                  skill(i, k)[0] +
                  "<small>" +
                  skill(i, k)[1] +
                  "</small>",
                btn(
                  h.used.includes(k) ? "Utilisé ✓" : "Activer",
                  `use(who,${k})`,
                  "",
                  !active(),
                ),
              ),
        )
        .join("");
}
function allowed(k) {
  return who !== 3 || [2, 3].includes(k);
}
function equip(k) {
  let h = hero(),
    remove = h.wear.includes(k);
  change(remove ? "Retiré" : "Équipé", () => {
    h.wear = h.wear.filter(
      (a) =>
        items[a][2] !== items[k][2] &&
        !([3, 5].includes(k) && a === 8) &&
        !(k === 8 && [3, 5].includes(a)),
    );
    if (!remove) h.wear.push(k);
  });
}
function gearLine(k, shop = false) {
  let h = hero(),
    x = items[k],
    on = h.wear.includes(k);
  return row(
    art("t" + gearArt[k]) +
      "<b>" +
      x[0] +
      "</b><small>" +
      x[2] +
      (x[3] ? " · " + (x[2] === "Main" ? "ATQ " : "DÉF +") + x[3] : "") +
      (x[4] ? " · " + x[4] : "") +
      "</small>",
    shop
      ? btn(
          h.bag.includes(k) ? "Acquis" : x[1] + " PO",
          `buy(${k})`,
          "",
          h.bag.includes(k) || h.g < x[1] || h.dead,
        )
      : btn(on ? "Retirer" : "Équiper", `equip(${k})`, on ? "on" : "") +
          btn("×", `discard(${k})`),
  );
}
function discard(k) {
  let h = hero();
  confirmDo(items[k][0], "Retirer du sac sans remboursement ?", "Retirer", () =>
    change("Objet retiré", () => {
      h.bag = h.bag.filter((x) => x !== k);
      h.wear = h.wear.filter((x) => x !== k);
    }),
  );
}
function buy(k) {
  let h = hero();
  if (!s.q && h.g >= items[k][1] && !h.bag.includes(k))
    change("Achat ajouté au sac", () => {
      h.g -= items[k][1];
      h.bag.push(k);
    });
}
function inventory(h, i) {
  return (
    "<section class=paper>" +
    combat(h) +
    "</section><h2>Équipement · " +
    h.g +
    " PO</h2>" +
    h.bag.map((k) => gearLine(k)).join("") +
    btn("Ajouter du butin", "addLoot()", "block") +
    h.loot
      .map((x, k) => row(esc(x), btn("Utiliser", `consume(${k})`)))
      .join("") +
    (h.unlocked ? mission(h, i) : "") +
    (!s.q ? btn("Armurerie", "go(4)", "block") : "")
  );
}
function addLoot() {
  let h = hero();
  pop(
    "Butin trouvé",
    `<select class=field id=found><option value="-1">Potion ou objet libre</option>${items.map((a, k) => (allowed(k) && !h.bag.includes(k) ? `<option value="${k}">${a[0]}</option>` : "")).join("")}</select><input id=custom class=field maxlength=100 placeholder="Nom de l’objet libre">` +
      btn("Ajouter", "takeLoot()", "block primary"),
  );
}
function takeLoot() {
  let h = hero(),
    k = +$("found").value,
    t = $("custom").value.trim();
  if (k < 0 && !t) return $("custom").focus();
  change("Butin ajouté", () => (k < 0 ? h.loot.push(t) : h.bag.push(k)));
}
function consume(k) {
  let h = hero();
  confirmDo(
    esc(h.loot[k]),
    "Retirer du sac ? Applique son effet à la table.",
    "Consommer",
    () => change("Objet consommé", () => h.loot.splice(k, 1)),
  );
}
function magic(h, i) {
  if (i < 2)
    return (
      "<p>Cette classe ne prépare pas de sorts. Utilise le sac pour les parchemins.</p>" +
      btn("Ouvrir le sac", "go(1)", "block")
    );
  return (
    "<p>Une école pour l’Elfe, les trois autres pour l’Enchanteur. Résous chaque effet avec ta carte.</p>" +
    (!s.q
      ? '<label>École de l’Elfe<select class=field onchange="school(+this.value)">' +
        schools
          .map(
            (x, k) =>
              `<option value=${k} ${s.school === k ? "selected" : ""}>${x}</option>`,
          )
          .join("") +
        "</select></label>"
      : "") +
    schools
      .map((x, j) =>
        (j === s.school) !== (i === 2)
          ? ""
          : "<h2>" +
            x +
            "</h2>" +
            spells
              .slice(j * 3, j * 3 + 3)
              .map((t, n) => {
                let k = j * 3 + n;
                return row(
                  art("t" + magicArt[k]) + t,
                  btn(
                    h.cast.includes(k) ? "Lancé ✓" : "Lancer",
                    `castSpell(${k})`,
                    "",
                    !active(),
                  ),
                );
              })
              .join(""),
      )
      .join("")
  );
}
function school(j) {
  change("Écoles réparties", () => (s.school = j));
}
function castSpell(k) {
  let h = hero();
  change(
    h.cast.includes(k) ? "Sort récupéré" : "Sort lancé",
    () =>
      (h.cast = h.cast.includes(k)
        ? h.cast.filter((x) => x !== k)
        : [...h.cast, k]),
  );
}
function tree(h, i) {
  let j = paths[i],
    p = D[i][4][j],
    a = cost(h);
  return (
    row(h.xp + " XP libres · " + h.g + " PO", btn("Règles", "rules()")) +
    "<p>" +
    (h.got.length === 9
      ? "Toutes les voies sont maîtrisées."
      : h.bought
        ? "Entraînement terminé pour cette étape."
        : "Niveau suivant · " + a[0] + " XP" + (a[1] ? " + 50 PO" : "")) +
    "</p>" +
    btn("Parcours conseillé", "advice()", "block") +
    "<div class=paths>" +
    D[i][4]
      .map(([t], n) =>
        btn(t, `paths[who]=${n};render()`, j === n ? "primary" : ""),
      )
      .join("") +
    "</div><h2>" +
    p[1] +
    "</h2><section class=path>" +
    [0, 1, 2].map((r) => card(i, j, r)).join("") +
    "</section>" +
    mission(h, i)
  );
}
function mission(h, i) {
  let [t, d, r, e] = missions[i];
  return (
    "<article class=card>" +
    art("t" + [81, 44, 34, 28][i]) +
    "<span class=tag>Quête de classe · Niveau 2</span><h3>" +
    t +
    "</h3><p>" +
    d +
    " Remporte la quête en vie.</p><b>" +
    r +
    "</b><p>" +
    e +
    "</p>" +
    (h.unlocked
      ? btn(
          h.spent ? "Relique utilisée ✓" : "Activer la relique",
          'toggleMark("spent")',
          "block",
          !active(),
        )
      : btn(
          h.mark ? "Objectif rempli ✓" : "Valider l’objectif",
          'toggleMark("mark")',
          "block",
          !active() || !h.got.length,
        )) +
    "</article>"
  );
}
function toggleMark(k) {
  change("Relique · mise à jour", () => (hero()[k] = !hero()[k]));
}
function rest(h, i) {
  h.hp = life[i];
  h.mp = mind[i];
  h.used = [];
  h.cast = [];
  h.spent = false;
}
function settle(rows, win) {
  for (let a of rows) {
    let i = a.i,
      h = hero(i);
    h.bought = false;
    h.dead = !a.alive;
    if (win && a.alive && h.mark) h.unlocked = true;
    h.mark = false;
    if (a.alive) rest(h, i);
    else h.hp = 0;
  }
}
function grace() {
  let h = hero();
  change("Retour en ville", () => {
    h.dead = false;
    rest(h, who);
  });
}
function town(h, i) {
  if (s.q)
    return (
      "<h2>" +
      esc(s.q.t) +
      "</h2>" +
      btn("Terminer et rentrer en ville", "finish()", "primary block") +
      btn("Effets en attente", "note()", "block") +
      mission(h, i) +
      journal()
    );
  return (
    "<h2>La halte des voyageurs</h2>" +
    btn("Partir en quête", "start()", "primary block") +
    btn(
      h.dead ? "Gracier ce héros" : "Repos du groupe",
      "townRest()",
      "block",
    ) +
    btn("Entraînement · " + h.xp + " XP", "go(3)", "block") +
    row(art("t0") + "<h2>Armurerie</h2>", h.g + " PO") +
    "<small>Équipe ensuite tes achats dans le sac.</small>" +
    items.map((x, k) => (allowed(k) ? gearLine(k, true) : "")).join("") +
    journal()
  );
}
function townRest() {
  if (s.q) return;
  if (hero().dead)
    return confirmDo(
      "Grâce maison",
      "Ce héros conserve son équipement et ses talents.",
      "Gracier",
      grace,
    );
  change("Les survivants ont récupéré", () =>
    s.h.forEach((h, i) => {
      if (!h.dead) rest(h, i);
    }),
  );
}
function personal(i) {
  try {
    return localStorage.getItem("portrait-" + i);
  } catch {
    return null;
  }
}
function photo(i) {
  let input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.onchange = async () => {
    try {
      let img = new Image(),
        url = URL.createObjectURL(input.files[0]);
      img.src = url;
      await img.decode();
      URL.revokeObjectURL(url);
      let c = document.createElement("canvas"),
        n = Math.min(img.width, img.height);
      c.width = c.height = 420;
      c.getContext("2d").drawImage(
        img,
        (img.width - n) / 2,
        (img.height - n) / 2,
        n,
        n,
        0,
        0,
        420,
        420,
      );
      localStorage.setItem("portrait-" + i, c.toDataURL("image/jpeg", 0.88));
      render();
      $("photoInfo").textContent = "Portrait enregistré sur cet appareil.";
    } catch {
      $("photoInfo").textContent = "Image illisible ou stockage plein.";
    }
  };
  input.click();
}
if (!local) {
  $("save").textContent = "Stockage illisible · export conseillé";
} else persist();
render();
if ("serviceWorker" in navigator && location.protocol !== "file:")
  navigator.serviceWorker
    .register("./sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then(() => ($("offline").textContent = "Prêt hors ligne"))
    .catch(() => ($("offline").textContent = "Hors ligne indisponible"));
function switchFont(){
const rune=document.documentElement.classList.toggle('runes');
try{localStorage.setItem('guilde-typo',rune?'rune':'aspre')}catch{}
hide();msg(rune?'Guilde Rune':'Aspre · Amertüme Online')
}
try{document.documentElement.classList.toggle('runes',localStorage.getItem('guilde-typo')==='rune')}catch{}
