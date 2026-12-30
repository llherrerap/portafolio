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

// Copiar el correo; si el navegador no deja, queda seleccionado para copiarlo a mano
const copy = document.querySelector(".email button");
const address = copy.previousElementSibling;
const copyLabel = copy.textContent;

copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(address.textContent);
    copy.textContent = copy.dataset.done;
    setTimeout(() => { copy.textContent = copyLabel; }, 2000);
  } catch {
    getSelection().selectAllChildren(address);
  }
});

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

// Carrusel de proyectos: flechas y barra de avance
const track = document.querySelector(".track");
if (track) {
  const [prev, next] = ["prev", "next"].map((name) => document.querySelector(`.controls .${name}`));
  const thumb = document.querySelector(".progress i");
  const step = () => track.firstElementChild.offsetWidth + parseFloat(getComputedStyle(track).columnGap);
  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    prev.disabled = track.scrollLeft < 2;
    next.disabled = track.scrollLeft > max - 2;
    thumb.style.width = `${(track.clientWidth / track.scrollWidth) * 100}%`;
    thumb.style.left = `${(track.scrollLeft / track.scrollWidth) * 100}%`;
  };
  // Avanza de a tantas tarjetas como se ven completas (dos en pantallas anchas)
  const move = (direction) => {
    const size = Math.max(1, Math.floor((track.clientWidth + parseFloat(getComputedStyle(track).columnGap)) / step() + 0.05));
    const current = track.scrollLeft / step();
    const page = direction > 0 ? Math.floor(current / size + 0.05) + 1 : Math.ceil(current / size - 0.05) - 1;
    track.scrollTo({ left: page * size * step() });
  };
  prev.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  // Avance automático: se detiene con el cursor, el teclado o el dedo, y fuera de pantalla
  const carousel = document.querySelector(".carousel");
  const play = carousel.querySelector(".play");
  let stopped = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let hovering = false;
  let visible = false;
  let wait = 0;
  let timer;
  const paint = () => {
    play.classList.toggle("stopped", stopped);
    play.setAttribute("aria-label", stopped ? play.dataset.play : play.dataset.pause);
  };
  const advance = () => {
    if (stopped || hovering || !visible || document.hidden || Date.now() < wait) return;
    if (carousel.querySelector(":focus-visible")) return;
    if (next.disabled) track.scrollTo({ left: 0 });
    else move(1);
  };
  const restart = () => {
    clearInterval(timer);
    timer = setInterval(advance, 5000);
  };
  play.addEventListener("click", () => {
    stopped = !stopped;
    paint();
    restart();
  });
  carousel.addEventListener("pointerenter", (event) => (hovering = event.pointerType === "mouse"));
  carousel.addEventListener("pointerleave", () => (hovering = false));
  ["touchstart", "touchend", "wheel"].forEach((type) =>
    track.addEventListener(type, () => (wait = Date.now() + 8000), { passive: true })
  );
  [prev, next].forEach((button) => button.addEventListener("click", restart));
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) restart();
  }, { threshold: 0.5 }).observe(track);
  paint();

  track.addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
}

// En celular, las experiencias anteriores se despliegan con «+»
const english = document.documentElement.lang.startsWith("en");
document.querySelectorAll(".jobs article").forEach((job) => {
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "job-toggle";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", `${english ? "Details of" : "Detalle de"} ${job.querySelector("h3").textContent}`);
  toggle.addEventListener("click", () => toggle.setAttribute("aria-expanded", job.classList.toggle("open")));
  job.querySelector(".company").append(toggle);
  job.classList.add("collapsible");
});
