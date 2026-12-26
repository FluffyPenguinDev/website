const $ = (q) => document.querySelector(q),
  main = $("main"),
  modal = $("dialog");
const paths = {
  rules:
    "M12 17v.1 M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0",
  on: "M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14",
  off: "M3 9h4l5-5v16l-5-5H3z M16 10l5 5m0-5-5 5",
  plus: "M5 12h14M12 5v14",
  x: "M6 6l12 12M6 18L18 6",
  go: "M4 12h16m-7-7 7 7-7 7",
  people:
    "M2 20v-2q0-5 6-5t6 5v2M11.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 4q6 3 0 6M17 14q5 0 5 6",
};
const icon = (k) =>
  `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
const dots = (n) =>
  ["", "4", "08", "048", "0268", "02468", "023568"][n]
    .split("")
    .map(
      (v) =>
        `<circle cx="${23 + (v % 3) * 27}" cy="${23 + Math.floor(v / 3) * 27}" r="9" fill="#122245"/>`,
    )
    .join("");
const cube = (x, y, s, a, n) =>
  `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><rect x="-45" y="-35" width="100" height="100" rx="20" fill="#00276b" opacity=".45"/><rect x="-43" y="-42" width="100" height="100" rx="18" fill="#bbcce6"/><path d="M37 -49L52 -36Q58 -31 57 -20V39L42 25Z" fill="#dbe8f9"/><rect x="-51" y="-53" width="100" height="100" rx="18" fill="url(#ivory)" stroke="white" stroke-width="2"/><g transform="translate(-51 -53)">${dots(n)}</g></g>`;
const hero = `<div class="hero"><svg class="art" viewBox="0 0 400 180" aria-hidden="true"><defs><linearGradient id="ivory" x2=".35" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff2d6"/></linearGradient></defs>
<path d="M30 90l-20 -6m24 -8L16 60m346 16 24 -14m-20 28 27 -3" stroke="#90d5ff" stroke-width="6" stroke-linecap="round"/>
${[
  [96, 31, 1],
  [289, 21, 0.67],
  [356, 143, 0.85],
  [35, 143, 0.54],
  [140, 63, 0.42],
  [330, 43, 0.34],
]
  .map(
    ([x, y, s]) =>
      `<path transform="translate(${x} ${y}) scale(${s}) rotate(12)" d="M0 -21 Q4 -4 19 0Q4 4 0 21Q-4 4 -19 0Q-4 -4 0 -21" fill="#ffda32"/>`,
  )
  .join("")}
${cube(99, 114, 0.82, -24, 3)}${cube(299, 103, 0.86, 23, 6)}${cube(196, 77, 1.14, -11, 5)}</svg><h1 class="word">Würfelabend</h1><svg class="swash" viewBox="0 0 330 28"><path d="M3 23Q122 -7 325 9Q330 11 321 12Q151 7 6 27Q0 28 3 23" fill="#ffcf20"/></svg></div>`;
function avatar(i) {
  let [bg, skin, ear] = [
    ["#ffe29c", "#fd8431", "M10 28L7 5L28 17M36 17L57 5L54 28"],
    ["#bde3ff", "#536695", "M10 28L8 7L28 17M36 17L56 7L54 28"],
    ["#b7edda", "#bd774f", ""],
    ["#eedaff", "#fff", ""],
    ["#ffcad2", "#eaa42e", ""],
    ["#c4f1ff", "#92bc56", ""],
  ][i];
  return `<svg class="avatar" style="background:${bg}" viewBox="0 0 64 64"><g fill="${skin}"><path d="${ear || "M0 0"}"/>${i > 1 ? '<circle cx="15" cy="21" r="11"/><circle cx="49" cy="21" r="11"/>' : ""}<ellipse cx="32" cy="35" rx="25" ry="23"/></g><path d="M8 34Q18 32 32 43Q46 32 56 34Q53 57 32 58Q11 57 8 34" fill="#fff6dc"/><g fill="#152744"><circle cx="21" cy="31" r="3"/><circle cx="43" cy="31" r="3"/><path d="M27 41Q32 37 37 41Q32 51 27 41"/></g></svg>`;
}
let names = ["Spieler 1", "Spieler 2"],
  g = null,
  sound = true,
  ctx;
try {
  g = JSON.parse(localStorage.waGame || "null");
  sound = localStorage.waSound !== "false";
  if (g) names = g.names;
} catch {}
function save() {
  try {
    localStorage.waGame = JSON.stringify(g);
    localStorage.waSound = sound;
  } catch {}
}
function ping(freq = 540) {
  if (!sound || !window.AudioContext) return;
  ctx ??= new AudioContext();
  ctx.resume();
  let o = ctx.createOscillator(),
    v = ctx.createGain();
  o.frequency.value = freq;
  o.connect(v);
  v.connect(ctx.destination);
  v.gain.value = 0.09;
  v.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
  o.start();
  o.stop(ctx.currentTime + 0.15);
}
function volume() {
  let b = $("#sound");
  b.innerHTML = icon(sound ? "on" : "off");
  b.title = sound ? "Ton ausschalten" : "Ton einschalten";
  b.setAttribute("aria-label", b.title);
}
volume();
$("#sound").onclick = () => {
  sound = !sound;
  volume();
  save();
  ping();
};
const esc = (v) =>
  v.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
function popup(title, body, action, cb) {
  modal.innerHTML = `<header><h2>${title}</h2><button aria-label="Schließen" onclick="modal.close()">${icon("x")}</button></header>${body}${action ? '<button class="primary">' + action + '</button><button class="link" onclick="modal.close()">Abbrechen</button>' : ""}`;
  if (cb)
    modal.querySelector(".primary").onclick = () => {
      modal.close();
      cb();
    };
  modal.showModal();
}
$("#rules").innerHTML = icon("rules") + "Spielregeln";
$("#rules").onclick = () =>
  popup(
    "Spielregeln",
    `<p>Gebt das Gerät nach jedem Zug weiter. Nach 14 Runden gewinnt, wer die meisten Punkte hat. Bei Gleichstand teilt ihr euch den Sieg.</p><p><b>Würfeln</b> · Pro Zug hast du bis zu drei Würfe. Tippe auf Würfel, um sie zu halten oder wieder freizugeben.</p><p><b>Eintragen</b> · Wähle nach einem Wurf ein freies Feld. Jedes Feld zählt einmal. Du darfst auch eine Null eintragen.</p><p><b>Einser bis Sechser</b> · Addiere alle passenden Augen. Ab 63 Punkten in diesem Teil gibt es 35 Bonuspunkte.</p><p><b>Doppelpack</b> · Zwei verschiedene Paare zählen ihre vier Augenwerte. Ein Drilling kann ein Paar liefern.</p><p><b>Dreier- und Viererpasch</b> · Bei mindestens drei bzw. vier gleichen Würfeln zählt die gesamte Augensumme.</p><p><b>Volles Haus</b> · Drilling und ein anderes Paar ergeben 25 Punkte.</p><p><b>Kleine und große Straße</b> · Vier aufeinanderfolgende Zahlen bringen 30 Punkte, fünf bringen 40.</p><p><b>Fünfling</b> · Fünf gleiche Würfel bringen 50 Punkte.</p><p><b>Chance</b> · Alle Augen zählen.</p>`,
  );
function setup() {
  main.className = "";
  main.innerHTML =
    hero +
    `<section class="panel"><header><h2>Wer spielt mit?</h2><span class="count">${names.length} / 6</span></header>${names.map((n, i) => `<div class="row">${avatar(i)}<input aria-label="Name Spieler ${i + 1}" maxlength="18" placeholder="Spieler ${i + 1}" value="${esc(n)}" onfocus="this.select()" oninput="names[${i}]=this.value">${names.length > 2 ? `<button class="remove" aria-label="Spieler ${i + 1} entfernen" onclick="names.splice(${i},1);setup()">${icon("x")}</button>` : ""}</div>`).join("")}${names.length < 6 ? `<button class="add" onclick="names.push('Spieler '+(names.length+1));setup()">${icon("plus")}Spieler hinzufügen</button>` : ""}<button class="primary" onclick="start()">Spiel starten ${icon("go")}</button></section><div class="foot">${icon("people")}Lokal auf einem Gerät</div>`;
}
const labels = [
  "Einser",
  "Zweier",
  "Dreier",
  "Vierer",
  "Fünfer",
  "Sechser",
  "Doppelpack",
  "Dreierpasch",
  "Viererpasch",
  "Volles Haus",
  "Kleine Straße",
  "Große Straße",
  "Fünfling",
  "Chance",
];
const sum = (a) => a.reduce((s, n) => s + n, 0),
  upper = (a) => sum(a.slice(0, 6)),
  total = (a) => sum(a) + (upper(a) >= 63 ? 35 : 0);
function points(d) {
  const c = [1, 2, 3, 4, 5, 6].map((v) => d.filter((x) => x === v).length),
    pairs = c.map((n, i) => (n >= 2 ? 2 * (i + 1) : 0)).filter(Boolean),
    m = Math.max(...c),
    seq = c
      .join("")
      .split("0")
      .reduce((max, s) => Math.max(max, s.length), 0);
  return [
    ...c.map((n, i) => n * (i + 1)),
    pairs.length === 2 ? sum(pairs) : 0,
    m >= 3 ? sum(d) : 0,
    m >= 4 ? sum(d) : 0,
    c.includes(2) && m === 3 ? 25 : 0,
    seq >= 4 ? 30 : 0,
    seq === 5 ? 40 : 0,
    m === 5 ? 50 : 0,
    sum(d),
  ];
}
function start() {
  names = names.map((n, i) => n.trim() || "Spieler " + (i + 1));
  g = { names, turn: 0, rows: names.map(() => Array(14).fill(null)) };
  next();
}
function next() {
  Object.assign(g, { d: [1, 2, 3, 4, 5], held: Array(5).fill(false), roll: 0 });
  save();
  render();
  scrollTo(0, 0);
  ping(760);
}
function roll() {
  if (g.roll >= 3 || g.held.every(Boolean)) return;
  g.d = g.d.map((v, i) => (g.held[i] ? v : 1 + Math.floor(Math.random() * 6)));
  g.roll++;
  save();
  render();
  document
    .querySelectorAll(".die:not(.held)")
    .forEach((b) => b.classList.add("shake"));
  ping(260);
  setTimeout(() => ping(340), 85);
}
function choose(i) {
  let p = g.turn % names.length,
    v = points(g.d)[i];
  if (!g.roll || g.rows[p][i] != null) return;
  popup(
    labels[i],
    `<p>Für <b>${esc(names[p])}</b> ${v} ${v === 1 ? "Punkt" : "Punkte"} eintragen? Dieses Feld ist danach belegt.</p>`,
    v ? "Eintragen" : "Mit 0 streichen",
    () => {
      g.rows[p][i] = v;
      g.turn++;
      next();
    },
  );
}
function ranking() {
  return g.rows
    .map((r, i) => ({ i, t: total(r) }))
    .sort((a, b) => b.t - a.t)
    .map(
      ({ i, t }) =>
        `<div class="rank">${avatar(i)}<span>${esc(names[i])}</span>${t} Pkt.</div>`,
    )
    .join("");
}
function resetGame() {
  g = null;
  save();
  setup();
  scrollTo(0, 0);
}
function render() {
  if (!g) return setup();
  if (g.turn === names.length * 14) {
    main.className = "";
    let best = Math.max(...g.rows.map(total));
    main.innerHTML =
      hero +
      `<section class="panel"><h2 style="overflow-wrap:anywhere">${names
        .filter((_, i) => total(g.rows[i]) === best)
        .map(esc)
        .join(
          " & ",
        )} · Platz 1!</h2>${ranking()}<button class="primary" onclick="start()">Revanche</button><button class="link" onclick="resetGame()">Neue Spielrunde</button></section>`;
    return;
  }
  const p = g.turn % names.length,
    a = g.rows[p],
    v = points(g.d);
  main.className = "play";
  main.innerHTML = `<section class="tray"><div class="between"><span>Runde ${Math.floor(g.turn / names.length) + 1} / 14</span><button class="glass" onclick="popup('Punktestand',ranking())">Punktestand</button></div><h2>${avatar(p)} ${esc(names[p])}</h2><p>Wurf ${g.roll} von 3</p><div class="dice">${g.d.map((n, i) => `<button aria-label="Würfel ${i + 1}, ${n} Augen" aria-pressed="${g.held[i]}" class="die ${g.held[i] ? "held" : ""}" ${!g.roll || g.roll === 3 ? "disabled" : ""} onclick="g.held[${i}]=!g.held[${i}];save();render()"><svg viewBox="0 0 100 100">${dots(n)}</svg></button>`).join("")}</div><p>${!g.roll ? "Bereit für den ersten Wurf?" : g.roll === 3 || g.held.every(Boolean) ? "Wähle ein freies Feld." : "Zum Halten auf die Würfel tippen."}</p>${g.roll < 3 && !g.held.every(Boolean) ? `<button class="primary" onclick="roll()">${g.roll ? "Weiterwürfeln" : "Würfeln"}</button>` : ""}</section>
<section class="panel"><header><h2>Wertungsblatt</h2><span class="count">${total(a)} Pkt.</span></header>${labels.map((l, i) => `<button class="score ${a[i] != null ? "done" : ""}" onclick="choose(${i})" ${!g.roll || a[i] != null ? "disabled" : ""}><span>${i < 6 ? `<svg class="mini" viewBox="0 0 100 100">${dots(i + 1).replaceAll("#122245", "white")}</svg>` : ""}${l}</span>${a[i] != null ? "✓ " + a[i] : g.roll ? "<b>+" + v[i] + "</b>" : "–"}</button>${i === 5 ? `<div class="between bonus">Bonus · ${upper(a)} / 63 <b>${upper(a) >= 63 ? "+35" : "0"}</b></div>` : ""}`).join("")}<button class="link" onclick="popup('Spiel beenden?','<p>Der aktuelle Spielstand geht verloren.</p>','Spiel beenden',resetGame)">Spiel beenden</button></section>`;
}
render();
