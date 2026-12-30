const root = document.documentElement;

// Al bajar: sombra del encabezado y sección actual en el menú
const header = document.querySelector(".top");
const links = [...document.querySelectorAll(".links a")];
const sections = links.map((link) => document.querySelector(link.hash));

function onScroll() {
  header.classList.toggle("scrolled", scrollY > 8);
  const atEnd = scrollY > 8 && innerHeight + scrollY >= root.scrollHeight - 8;
  // Al final de la página se respeta la sección elegida en el menú, si sigue a la vista
  const chosen = sections.findIndex((section) => `#${section.id}` === location.hash);
  const keep = chosen >= 0 && sections[chosen].getBoundingClientRect().top >= 0;
  const current = atEnd
    ? keep ? chosen : sections.length - 1
    : sections.findLastIndex((section) => section.getBoundingClientRect().top <= innerHeight * 0.4);
  links.forEach((link, i) => {
    if (i === current) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Menú hamburguesa
const burger = document.querySelector(".burger");
const menu = document.querySelector("#menu");
const behind = document.querySelectorAll("main, footer");

function toggleMenu(open) {
  root.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? burger.dataset.close : burger.dataset.open);
  behind.forEach((el) => { el.inert = open; });
}

burger.addEventListener("click", () => toggleMenu(!root.classList.contains("open")));
header.addEventListener("click", (e) => { if (e.target.closest("a")) toggleMenu(false); });
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && root.classList.contains("open")) {
    toggleMenu(false);
    burger.focus();
  }
});
matchMedia("(min-width: 1000px)").addEventListener("change", () => toggleMenu(false));

// La consola escribe el programa y al final muestra el resultado
const scene = document.querySelector(".scene");
const code = scene.querySelector(".code");

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const original = code.innerHTML;
  const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (walker.nextNode()) texts.push(walker.currentNode);
  const letters = [];
  for (const text of texts) {
    const parts = document.createDocumentFragment();
    for (const char of text.data) {
      if (char.trim()) {
        const letter = document.createElement("i");
        letter.textContent = char;
        letters.push(letter);
        parts.append(letter);
      } else {
        parts.append(char);
      }
    }
    text.replaceWith(parts);
  }
  scene.classList.add("typing");

  const duration = 2600;
  let start;
  let shown = 0;
  const type = (time) => {
    start ??= time;
    const target = Math.min(letters.length, Math.ceil(((time - start) / duration) * letters.length));
    while (shown < target) letters[shown++].classList.add("on");
    if (shown < letters.length) return requestAnimationFrame(type);
    setTimeout(() => {
      code.innerHTML = original;
      scene.classList.replace("typing", "typed");
    }, 350);
  };
  requestAnimationFrame(type);
}

// Selector de proyectos: un panel visible a la vez, con clic, flechas o deslizando
const tabs = [...document.querySelectorAll('.tabs [role="tab"]')];
const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
let selected = 0;

function select(index) {
  selected = (index + tabs.length) % tabs.length;
  tabs.forEach((tab, i) => {
    tab.setAttribute("aria-selected", i === selected);
    tab.tabIndex = i === selected ? 0 : -1;
    panels[i].hidden = i !== selected;
  });
  const tab = tabs[selected];
  const list = tab.parentElement;
  list.scrollTo({ left: tab.offsetLeft - list.offsetLeft - 16 });
}

if (tabs.length) {
  select(0);
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(i));
    tab.addEventListener("keydown", (event) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      select(selected + step);
      tabs[selected].focus();
    });
  });

  const area = document.querySelector(".panels");
  let from;
  area.addEventListener("touchstart", (event) => (from = event.touches[0]), { passive: true });
  area.addEventListener("touchend", (event) => {
    const x = event.changedTouches[0].clientX - from.clientX;
    const y = event.changedTouches[0].clientY - from.clientY;
    if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y)) select(selected + (x < 0 ? 1 : -1));
  }, { passive: true });
}
