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
