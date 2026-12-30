// Home page cursor: soft drafting guides that follow the mouse over the sample plan.
(() => {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  function attach() {
    const paper = document.querySelector(".paper");
    if (!paper || paper.querySelector(".read")) return;
    paper.insertAdjacentHTML("beforeend", '<i class="guide v"></i><i class="guide h"></i><span class="read" aria-hidden="true"></span>');
    const [v, h, read] = [".v", ".h", ".read"].map((c) => paper.querySelector(c));
    let x = 0, y = 0, tx = 0, ty = 0, frame = 0;

    function paint() {
      const ease = calm.matches ? 1 : 0.16; // move 16% of the remaining distance each frame
      x += (tx - x) * ease; y += (ty - y) * ease;
      v.style.transform = `translateX(${x}px)`;
      h.style.transform = `translateY(${y}px)`;
      read.style.transform = `translate(${Math.min(x + 12, paper.clientWidth - read.offsetWidth)}px, ${y + 12}px)`;
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(paint) : 0;
    }

    paper.onpointermove = (e) => {
      const box = paper.getBoundingClientRect(), svg = paper.querySelector("svg.plan");
      tx = e.clientX - box.left; ty = e.clientY - box.top;
      if (!paper.classList.contains("on")) { x = tx; y = ty; }
      // Turn the screen position into metres on the plot.
      const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      const plot = svg.querySelector(".plot"), w = +plot.getAttribute("width"), l = +plot.getAttribute("height");
      const inside = at.x >= 0 && at.x <= w && at.y >= 0 && at.y <= l;
      read.textContent = inside ? `${at.x.toFixed(1)} m across, ${(l - at.y).toFixed(1)} m up` : "Outside the plot";
      paper.classList.add("on");
      frame ||= requestAnimationFrame(paint);
    };
    paper.onpointerleave = () => paper.classList.remove("on");
  }

  addEventListener("hashchange", attach);
  attach();
})();

// Page and scroll animations, plus the scroll bar on the right.
(() => {
  if (new URLSearchParams(location.search).has("embed")) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const page = document.getElementById("page");
  document.body.insertAdjacentHTML("beforeend", '<div class="rail"><i></i><b></b><output></output></div>');
  const rail = document.querySelector(".rail");
  const [fill, knob, percent] = ["i", "b", "output"].map((t) => rail.querySelector(t));
  let seen, marks = [];

  const room = () => document.documentElement.scrollHeight - innerHeight;
  function update() {
    const max = room(), done = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    rail.classList.toggle("none", max < 80);
    fill.style.transform = `scaleY(${done})`;
    knob.style.top = `${done * 100}%`;
    percent.textContent = `${Math.round(done * 100)}%`;
    marks.forEach((m) => m.dot.classList.toggle("done", done >= m.at - 0.01));
  }
  // One dot for each heading on the page.
  function place() {
    const max = room();
    marks.forEach((m) => {
      const y = m.head.getBoundingClientRect().top + scrollY - 100;
      m.at = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      m.dot.style.top = `${m.at * 100}%`;
    });
    update();
  }

  function setup() {
    seen?.disconnect();
    marks.forEach((m) => m.dot.remove());
    marks = [...page.querySelectorAll("h1, h2")].map((head) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.innerHTML = "<span></span>";
      dot.firstChild.textContent = head.tagName === "H1" ? "Top" : head.textContent;
      dot.onclick = () => scrollTo({ top: head.tagName === "H1" ? 0 : head.getBoundingClientRect().top + scrollY - 100, behavior: calm.matches ? "auto" : "smooth" });
      rail.append(dot);
      return { head, dot, at: 0 };
    });
    if (!calm.matches) {
      page.classList.remove("enter"); page.getBoundingClientRect(); page.classList.add("enter");
      seen = new IntersectionObserver((items) => items.filter((e) => e.isIntersecting).forEach(({ target }) => {
        seen.unobserve(target);
        target.classList.add("in");
        setTimeout(() => target.classList.remove("rv", "in"), 1300);
      }), { threshold: 0.12 });
      page.querySelectorAll(".stage, section h2, #page > h2, .points > *, details, .panel, .closing, .fb").forEach((el) => {
        el.classList.add("rv");
        el.style.setProperty("--d", `${([...el.parentNode.children].indexOf(el) % 4) * 120}ms`);
        seen.observe(el);
      });
    }
    place();
  }

  addEventListener("scroll", update, { passive: true });
  new ResizeObserver(place).observe(document.body);
  addEventListener("hashchange", setup);
  setup();
})();
