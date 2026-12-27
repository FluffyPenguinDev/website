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
      : $("#browserspiele").getBoundingClientRect().top < innerHeight * 0.35
        ? "#browserspiele"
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
const modal = $("dialog");
const content = $("#content");
function show(title, description) {
  $("#title").textContent = title;
  $("#description").textContent = description;
  content.replaceChildren();
  modal.showModal();
}
$("#close").onclick = () => modal.close();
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
        '<a class="pill primary" href="https://github.com/FluffyPenguinDev/website/issues/new">Öffentliches Issue erstellen ↗</a><a href="https://github.com/FluffyPenguinDev" class="pill outline">GitHub-Profil ↗</a>';
    }),
);
