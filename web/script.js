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
