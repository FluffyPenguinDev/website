const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const nav = $("nav");
const menu = $("#menu");
menu.onclick = () =>
  menu.setAttribute("aria-expanded", nav.classList.toggle("open"));
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target) && nav.classList.contains("open"))
    menu.click();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) menu.click();
});
function markSection() {
  const bottom = scrollY + innerHeight >= document.body.scrollHeight - 3;
  const section =
    bottom || $("#ueber").getBoundingClientRect().top < innerHeight * 0.35
      ? "#ueber"
      : $("#projekte").getBoundingClientRect().top < innerHeight * 0.35
        ? "#projekte"
        : "#start";
  all("nav a").forEach((a) => a.classList.toggle("active", a.hash === section));
}
window.addEventListener("scroll", markSection);
markSection();
function theme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  $("#theme").setAttribute("aria-pressed", dark);
  $("#theme svg").innerHTML = dark
    ? '<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>'
    : '<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>';
}
theme(localStorage.dark === "true");
$("#theme").onclick = () => {
  const dark = !document.documentElement.classList.contains("dark");
  theme(dark);
  localStorage.dark = dark;
};
const views = all(".views button");
views.forEach(
  (button, index) =>
    (button.onclick = () => {
      $(".cards").classList.toggle("list", index === 1);
      views.forEach((b) => b.setAttribute("aria-pressed", b === button));
    }),
);
const projects = [
  [
    "Lunar Rush",
    "luna",
    "Reaktion",
    "Fang so viele Sterne wie möglich.",
    "Tippe auf den Stern, bevor er weiterzieht. Du hast 15 Sekunden.",
    stars,
  ],
  [
    "Cube Match",
    "cube",
    "Gedächtnis",
    "Finde alle acht Symbolpaare.",
    "Decke je zwei Felder auf. Gleiche Symbole bleiben sichtbar. Wie viele Züge brauchst du?",
    pairs,
  ],
  [
    "Pixel Paws",
    "cat",
    "Jump & Run",
    "Spring mit der Katze über Hindernisse.",
    "Tippe ins Spielfeld oder drücke die Leertaste zum Springen. Jeder übersprungene Kaktus zählt.",
    runner,
  ],
];
const modal = $("dialog");
const content = $("#content");
let cleanup = () => {};
function show(title, description) {
  $("#title").textContent = title;
  $("#description").textContent = description;
  content.replaceChildren();
  modal.showModal();
}
$("#close").onclick = () => modal.close();
modal.onclose = () => {
  cleanup();
  cleanup = () => {};
};
modal.onclick = (e) => {
  const box = modal.getBoundingClientRect();
  if (
    e.target === modal &&
    (e.clientX < box.left ||
      e.clientX > box.right ||
      e.clientY < box.top ||
      e.clientY > box.bottom)
  )
    modal.close();
};
all(".contact").forEach(
  (button) =>
    (button.onclick = () => {
      show(
        "Kontakt",
        "Fragen, Ideen oder Feedback? Schreib mir auf GitHub. Ein Issue ist öffentlich sichtbar. Bitte teile dort keine privaten Daten.",
      );
      content.innerHTML =
        '<a class="pill primary" href="https://github.com/PuffyPenguinDev/website/issues/new">Öffentliches Issue erstellen ↗</a><a href="https://github.com/PuffyPenguinDev" class="pill outline">GitHub-Profil ↗</a>';
    }),
);
projects.forEach(([title, image, type, tagline, instructions, game]) => {
  const card = document.createElement("button");
  card.className = "project";
  card.innerHTML =
    '<img alt="" src="assets/' +
    image +
    '.svg"><i><svg><use href="#arrow"/></svg></i><span class="details"><small>Spielbare Demo · ' +
    type +
    "</small><strong>" +
    title +
    "</strong><b>" +
    tagline +
    "</b></span>";
  card.onclick = () => {
    show(title, instructions);
    content.innerHTML =
      '<div id="status"></div><div id="play"></div><button class="pill primary" id="go">Spiel starten</button>';
    const go = $("#go");
    go.onclick = () => {
      cleanup();
      $("#play").replaceChildren();
      go.hidden = true;
      go.style.display = "none";
      cleanup = game($("#play"), $("#status"), (message) => {
        $("#status").textContent = message;
        go.hidden = false;
        go.style.display = "";
        go.textContent = "Noch einmal";
        go.focus({ preventScroll: true });
      });
    };
    go.focus();
  };
  $(".cards").append(card);
});
function board(play) {
  play.className = "board";
  return Array.from({ length: 16 }, (_, i) => {
    const tile = document.createElement("button");
    tile.className = "tile";
    tile.setAttribute("aria-label", "Feld " + (i + 1));
    play.append(tile);
    return tile;
  });
}
function stars(play, status, finish) {
  const tiles = board(play);
  let score = 0,
    current = -1,
    next = 0;
  const end = performance.now() + 15000;
  function move() {
    if (current >= 0) tiles[current].replaceChildren();
    current = (current + 1 + Math.floor(Math.random() * 15)) % 16;
    tiles[current].textContent = "★";
    if (!tiles.includes(document.activeElement))
      tiles[current].focus({ preventScroll: true });
    next = performance.now() + 950;
  }
  tiles.forEach(
    (t, i) =>
      (t.onclick = () => {
        if (i === current && performance.now() < end) {
          score++;
          move();
        }
      }),
  );
  const timer = setInterval(() => {
    const now = performance.now();
    if (now >= end) {
      clearInterval(timer);
      play.replaceChildren();
      finish("Zeit vorbei! Gesammelte Sterne: " + score);
      return;
    }
    if (now >= next) move();
    status.textContent =
      "Sterne: " + score + " · " + Math.ceil((end - now) / 1000) + " s";
  }, 50);
  return () => clearInterval(timer);
}
function pairs(play, status, finish) {
  const tiles = board(play);
  const icons = Array.from("★◆●▲♥☀✚♣".repeat(2));
  for (let i = 15; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [icons[i], icons[j]] = [icons[j], icons[i]];
  }
  let first = null,
    moves = 0,
    found = 0,
    timer;
  status.textContent = "Züge: 0";
  tiles.forEach((tile, i) => {
    tile.textContent = "?";
    tile.onclick = () => {
      if (timer || tile.disabled) return;
      tile.disabled = true;
      tile.textContent = icons[i];
      tile.classList.add("lit");
      if (!first) {
        first = tile;
        return;
      }
      status.textContent = "Züge: " + ++moves;
      if (first.textContent === tile.textContent) {
        first = null;
        if (++found === 8) finish("Geschafft in " + moves + " Zügen!");
      } else {
        timer = setTimeout(() => {
          for (const t of [tile, first]) {
            t.disabled = false;
            t.textContent = "?";
            t.classList.remove("lit");
          }
          first = null;
          timer = null;
        }, 700);
      }
    };
  });
  return () => clearTimeout(timer);
}
function runner(play, status, finish) {
  const canvas = document.createElement("canvas");
  canvas.width = 456;
  canvas.height = 216;
  canvas.tabIndex = 0;
  canvas.setAttribute(
    "aria-label",
    "Pixel Paws – zum Springen Leertaste drücken",
  );
  play.append(canvas);
  canvas.focus();
  const ctx = canvas.getContext("2d");
  const cat = new Image();
  cat.src = "assets/sprite.svg";
  let y = 0,
    v = 0,
    x = 456,
    score = 0,
    prev = performance.now(),
    frame,
    alive = true;
  const jump = () => {
    if (y === 0) v = 510;
  };
  canvas.onpointerdown = jump;
  const key = (e) => {
    if (alive && e.code === "Space") {
      e.preventDefault();
      if (!e.repeat) jump();
    }
  };
  document.addEventListener("keydown", key);
  function draw(now) {
    const dt = Math.min(0.034, (now - prev) / 1000);
    prev = now;
    v -= 1320 * dt;
    y = Math.max(0, y + v * dt);
    x -= Math.min(390, 210 + score * 14) * dt;
    if (x < -22) {
      x = 456;
      score++;
    }
    status.textContent = "Punkte: " + score;
    ctx.fillStyle = "#ffcb88";
    ctx.fillRect(0, 0, 456, 216);
    ctx.fillStyle = "#ffedab";
    ctx.beginPath();
    ctx.arc(338, 68, 35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#923c46";
    ctx.fillRect(0, 176, 456, 40);
    ctx.fillStyle = "#30815b";
    ctx.fillRect(x + 6, 141, 10, 35);
    ctx.fillRect(x, 155, 22, 6);
    ctx.fillRect(x, 147, 5, 8);
    ctx.fillStyle = "#4b2531";
    if (cat.complete && cat.naturalWidth) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cat, 42, 148 - y, 46, 28);
    } else ctx.fillRect(42, 148 - y, 44, 28);
    if (x < 85 && x + 20 > 51 && y < 32) {
      alive = false;
      finish("Spiel vorbei! Punkte: " + score);
    } else frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("keydown", key);
  };
}
