// Home page effects only. No sign-in or server code here; the page works without this file.
(() => {
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const HERO = [["large", "3 bedrooms", "3 bedrooms on a 12 × 15 m plot"], ["compact", "1 bedroom", "1 bedroom on a 7.5 × 10 m plot"],
    ["family", "2 bedrooms", "2 bedrooms on a 9 × 12 m plot"], ["duplex", "Two floors", "Ground floor of a two-floor home on 9 × 15 m"]];
  let timer, seen;

  // Number each part of a plan so CSS can draw it in order: plot, rooms, walls, openings, names.
  function draw(svg) {
    if (!svg || calm.matches) return;
    svg.querySelectorAll(".wall").forEach((w, i) => { w.setAttribute("pathLength", "1"); w.style.setProperty("--i", i); });
    svg.querySelectorAll(".r,.r-wet,.r-out,.r-park").forEach((r, i) => r.style.setProperty("--i", i));
    svg.classList.remove("draw"); svg.getBoundingClientRect(); svg.classList.add("draw");
  }

  function hero() {
    const sheet = document.querySelector(".hero .sheet");
    if (!sheet) return;
    const title = document.querySelector(".hero h1");
    title.innerHTML = title.textContent.replace("plot size", '<em>plot size</em>');
    const caption = sheet.querySelector("figcaption");
    sheet.insertAdjacentHTML("beforeend", `<div class="picks" role="group" aria-label="Sample shown">${HERO.map(([, label], i) =>
      `<button type="button" aria-pressed="${!i}">${label}</button>`).join("")}</div>`);
    const picks = [...sheet.querySelectorAll(".picks button")];
    let at = 0, auto = !calm.matches, over = false;
    const show = (i) => {
      at = i;
      const [key, label, text] = HERO[i];
      sheet.querySelector("svg.plan").outerHTML = planFor(key, label);
      caption.textContent = `${text}, drawn by Pyxelplot`;
      picks.forEach((b, n) => b.setAttribute("aria-pressed", n === i));
      draw(sheet.querySelector("svg.plan"));
    };
    picks.forEach((b, i) => (b.onclick = () => { auto = false; show(i); }));
    sheet.onpointerenter = () => (over = true);
    sheet.onpointerleave = () => { over = false; sheet.style.transform = ""; };
    if (mouse && !calm.matches) sheet.onpointermove = (e) => {
      const b = sheet.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
      sheet.style.transform = `perspective(900px) rotateX(${-y * 4}deg) rotateY(${x * 5}deg)`;
    };
    timer = setInterval(() => { if (auto && !over && !document.hidden && !sheet.contains(document.activeElement)) show((at + 1) % HERO.length); }, 6500);
    draw(sheet.querySelector("svg.plan"));
  }

  // Cards and headings slide in as they scroll into view.
  function reveal() {
    seen?.disconnect();
    if (calm.matches || !window.IntersectionObserver) return;
    seen = new IntersectionObserver((items) => items.filter((e) => e.isIntersecting).forEach(({ target }) => {
      seen.unobserve(target);
      target.classList.add("in");
      draw(target.querySelector("svg.plan"));
      // Drop the classes afterwards so hover effects are quick again.
      setTimeout(() => target.classList.remove("rv", "in"), 1200);
    }), { threshold: 0.15 });
    document.querySelectorAll("#page > h2, .sample, .points > *, .panel, details").forEach((el) => {
      el.classList.add("rv");
      el.style.setProperty("--d", `${([...el.parentNode.children].indexOf(el) % 4) * 90}ms`);
      seen.observe(el);
    });
  }

  function enhance() {
    clearInterval(timer);
    hero(); reveal();
    document.querySelectorAll(".sample").forEach((card) => (card.onpointerenter = () => draw(card.querySelector("svg.plan"))));
  }

  // A soft light follows the pointer over cards and the page background.
  if (mouse) addEventListener("pointermove", (e) => {
    const card = e.target.closest?.(".sample, .points > *");
    if (card) {
      const b = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - b.left}px`);
      card.style.setProperty("--my", `${e.clientY - b.top}px`);
    }
    root.style.setProperty("--px", `${e.clientX}px`);
    root.style.setProperty("--py", `${e.clientY}px`);
  }, { passive: true });

  // The new theme spreads out in a circle from the button.
  const button = document.getElementById("theme"), toggle = button.onclick;
  button.onclick = () => {
    if (!document.startViewTransition || calm.matches) return toggle();
    const b = button.getBoundingClientRect();
    root.style.setProperty("--tx", `${b.left + b.width / 2}px`);
    root.style.setProperty("--ty", `${b.top + b.height / 2}px`);
    document.startViewTransition(toggle);
  };

  if (new URLSearchParams(location.search).has("embed")) return;
  addEventListener("hashchange", enhance);
  enhance();
})();
