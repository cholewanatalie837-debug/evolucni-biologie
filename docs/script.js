// Zvýraznění aktuální sekce v navigaci (scroll-spy).
(function () {
  const toc = document.getElementById("toc");
  if (!toc) return;

  const links = Array.from(toc.querySelectorAll('a[href^="#"]'));
  const sections = links
    .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
    .filter(Boolean);
  let currentId = null;

  function setActive(id) {
    if (id === currentId) return;
    currentId = id;

    links.forEach((link) => {
      const active = link.getAttribute("href") === "#" + id;
      link.classList.toggle("menu-active", active);
      if (active) {
        link.setAttribute("aria-current", "true");
        // Na mobilu je menu vodorovné: posuneme ho, aby byla aktivní položka vidět.
        if (toc.scrollWidth > toc.clientWidth) {
          const item = link.parentElement.getBoundingClientRect();
          const box = toc.getBoundingClientRect();
          const left = toc.scrollLeft + item.left - box.left - (box.width - item.width) / 2;
          toc.scrollTo({ left: left, behavior: "smooth" });
        }
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  // Aktivní je poslední sekce, jejíž začátek je nad třetinou výšky okna.
  function update() {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    let active = sections[0];
    if (atBottom) {
      active = sections[sections.length - 1];
    } else {
      const line = window.innerHeight / 3;
      sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= line) active = section;
      });
    }
    setActive(active.id);
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
})();

// Časová osa jako hra: pojmy se přetahují (nebo vybírají kliknutím) na prázdná místa.
// Bez JavaScriptu zůstane osa normálně vyplněná.
(function () {
  const timeline = document.getElementById("timeline");
  const game = document.getElementById("timeline-game");
  const pool = document.getElementById("term-pool");
  const status = document.getElementById("game-status");
  const resetButton = document.getElementById("game-reset");
  if (!timeline || !game || !pool || !status || !resetButton) return;

  const slots = Array.from(timeline.querySelectorAll(".slot"));
  const terms = slots.map((slot) => slot.dataset.answer);
  let selected = null; // pojem vybraný kliknutím
  let drag = null; // probíhající přetahování
  let justDragged = false;

  slots.forEach((slot) => {
    const time = slot.closest("li").querySelector("time");
    slot.dataset.label = "Prázdné místo: " + (time ? time.textContent : "");
    slot.setAttribute("role", "button");
  });

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function makeTerm(text) {
    const term = document.createElement("button");
    term.type = "button";
    term.className = "term btn btn-sm btn-outline btn-primary";
    term.textContent = text;
    term.setAttribute("aria-pressed", "false");
    return term;
  }

  function placedCount() {
    return slots.filter((slot) => slot.classList.contains("slot-filled")).length;
  }

  function updateStatus(message) {
    const count = placedCount();
    if (count === slots.length) {
      status.textContent = "Výborně! Všechny pojmy jsou na správném místě.";
    } else {
      status.textContent = (message ? message + " " : "") + "Umístěno " + count + " z " + slots.length + ".";
    }
  }

  function start() {
    select(null);
    slots.forEach((slot) => {
      slot.textContent = "";
      slot.className = "slot";
      slot.tabIndex = 0;
      slot.setAttribute("aria-label", slot.dataset.label);
    });
    pool.replaceChildren(...shuffle(terms.slice()).map(makeTerm));
    updateStatus();
  }

  function select(term) {
    if (selected) {
      selected.classList.remove("btn-active");
      selected.setAttribute("aria-pressed", "false");
    }
    selected = term;
    if (term) {
      term.classList.add("btn-active");
      term.setAttribute("aria-pressed", "true");
    }
  }

  // Pojem sedí, pokud patří k události a ještě tam není.
  // U „Dánsko, Britské ostrovy, Irsko“ proto nezáleží na pořadí.
  function fits(text, slot) {
    const row = Array.from(slot.parentElement.querySelectorAll(".slot"));
    const remaining = row.map((s) => s.dataset.answer);
    row.forEach((s) => {
      if (s.classList.contains("slot-filled")) remaining.splice(remaining.indexOf(s.textContent), 1);
    });
    return remaining.includes(text);
  }

  function place(term, slot) {
    if (!slot || slot.classList.contains("slot-filled")) return false;
    const text = term.textContent;
    if (fits(text, slot)) {
      if (selected === term) select(null);
      term.remove();
      slot.textContent = text;
      slot.classList.add("slot-filled");
      slot.removeAttribute("tabindex");
      slot.removeAttribute("role");
      slot.removeAttribute("aria-label");
      updateStatus();
      return true;
    }
    slot.classList.remove("slot-wrong");
    void slot.offsetWidth; // znovu spustí animaci
    slot.classList.add("slot-wrong");
    setTimeout(() => slot.classList.remove("slot-wrong"), 600);
    updateStatus("„" + text + "“ sem nepatří.");
    return false;
  }

  function emptySlotAt(x, y) {
    const element = document.elementFromPoint(x, y);
    const slot = element && element.closest(".slot");
    return slot && timeline.contains(slot) && !slot.classList.contains("slot-filled") ? slot : null;
  }

  // Výběr kliknutím (funguje i z klávesnice)
  pool.addEventListener("click", (event) => {
    const term = event.target.closest(".term");
    if (!term || justDragged) return;
    select(term === selected ? null : term);
  });

  function useSlot(slot) {
    if (!slot || slot.classList.contains("slot-filled")) return;
    if (selected) place(selected, slot);
    else updateStatus("Nejdřív vyberte pojem.");
  }

  timeline.addEventListener("click", (event) => useSlot(event.target.closest(".slot")));
  timeline.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const slot = event.target.closest(".slot");
    if (!slot) return;
    event.preventDefault();
    useSlot(slot);
  });

  // Přetahování myší i prstem
  pool.addEventListener("pointerdown", (event) => {
    const term = event.target.closest(".term");
    if (!term || event.button !== 0) return;
    drag = { term: term, startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY, ghost: null, over: null };
    term.setPointerCapture(event.pointerId);
  });

  function setOver(slot) {
    if (drag.over === slot) return;
    if (drag.over) drag.over.classList.remove("slot-over");
    drag.over = slot;
    if (slot) slot.classList.add("slot-over");
  }

  function moveGhost() {
    drag.ghost.style.transform = "translate(" + (drag.x - drag.offsetX) + "px, " + (drag.y - drag.offsetY) + "px)";
    setOver(emptySlotAt(drag.x, drag.y));
  }

  // Když je pojem u horního nebo dolního okraje, stránka se sama posouvá.
  function autoScroll() {
    if (!drag || !drag.ghost) return;
    const bottom = Math.min(window.innerHeight, game.getBoundingClientRect().top);
    let step = 0;
    if (drag.y < 90) step = -12;
    else if (drag.y > bottom - 50 && drag.y < bottom) step = 12;
    if (step) {
      window.scrollBy(0, step);
      setOver(emptySlotAt(drag.x, drag.y));
    }
    requestAnimationFrame(autoScroll);
  }

  pool.addEventListener("pointermove", (event) => {
    if (!drag) return;
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (!drag.ghost) {
      if (Math.hypot(drag.x - drag.startX, drag.y - drag.startY) < 5) return;
      const rect = drag.term.getBoundingClientRect();
      drag.offsetX = drag.startX - rect.left;
      drag.offsetY = drag.startY - rect.top;
      drag.ghost = drag.term.cloneNode(true);
      drag.ghost.classList.add("term-ghost");
      drag.ghost.setAttribute("aria-hidden", "true");
      document.body.append(drag.ghost);
      drag.term.classList.add("term-dragging");
      select(null);
      requestAnimationFrame(autoScroll);
    }
    moveGhost();
  });

  function endDrag(drop) {
    if (!drag) return;
    const current = drag;
    drag = null;
    if (!current.ghost) return; // jen kliknutí
    current.ghost.remove();
    current.term.classList.remove("term-dragging");
    if (current.over) current.over.classList.remove("slot-over");
    if (drop) place(current.term, current.over);
    justDragged = true;
    setTimeout(() => (justDragged = false), 0);
  }

  pool.addEventListener("pointerup", () => endDrag(true));
  pool.addEventListener("pointercancel", () => endDrag(false));

  resetButton.addEventListener("click", start);

  timeline.classList.add("game-on");
  game.hidden = false;
  start();
})();
