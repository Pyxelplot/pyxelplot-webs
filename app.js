const $ = (id) => document.getElementById(id);
const API = ["localhost", "127.0.0.1"].includes(location.hostname) ? "http://127.0.0.1:8002" : "https://pyxelplot-backend.onrender.com";
const embed = new URLSearchParams(location.search).has("embed");
const list = (items) => `<div class="points">${items.map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p></div>`).join("")}</div>`;
const steps = (items) => `<ol class="points">${items.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join("")}</ol>`;
const faq = (items) => items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("");
const head = (h, p) => `<h1>${h}</h1><p>${p}</p>`;
const SAMPLES = [["compact", "1 bedroom", "7.5 × 10 m plot"], ["family", "2 bedrooms", "9 × 12 m plot"],
  ["large", "3 bedrooms", "12 × 15 m plot"], ["duplex", "Two floors", "9 × 15 m plot"]];
const planFor = (key, name) => PLANS[key].replace('role="img"', `role="img" aria-label="Sample floor plan: ${name}"`);

const PAGES = {
  overview: ["Home", () => `<div class="hero"><div><p class="eyebrow">Concept floor plans from your plot</p>
      <h1>Start with the plot.<br><em>See the home.</em></h1>
      <p class="lead">Enter your plot and the rooms you want on each floor. Pyxelplot draws layouts with walls, doors, stairs and pillars placed.</p>
      <a class="btn go big" href="/map-genre/">Start your plan <span aria-hidden="true">↗</span></a> <a class="link" href="#how">See how it works</a></div>
      <figure class="sheet">${planFor("large", "3 bedrooms")}<figcaption>3 bedrooms on a 12 × 15 m plot, drawn by Pyxelplot</figcaption></figure></div>
    <ul class="facts"><li>Up to five designs</li><li>A plan for every floor</li><li>Optional Vastu placement</li><li>PNG download</li></ul>
    <section><p class="eyebrow">Starting points</p><h2>Pick a plot close to <em>yours</em></h2>
    <div class="samples">${SAMPLES.map(([key, name, size], i) => `<a class="sample" href="/map-genre/?template=${key}"><span class="num">0${i + 1}</span>${planFor(key, name)}<h3>${name}</h3><span>${size}</span><span class="arrow" aria-hidden="true">↗</span></a>`).join("")}</div></section>
    <section><p class="eyebrow">How it goes</p><h2>Three quiet steps to a <em>first drawing</em></h2>
    ${steps([["Describe your plot", "Width, length, road side and weather, then the rooms on each floor."], ["Compare the designs", "Look at each layout and check the room sizes."], ["Keep a copy", "Download any floor as a PNG. You sign in first, with a code sent by e-mail."]])}</section>
    <section class="split"><div><p class="eyebrow">Good to know</p><h2>Questions, <em>answered</em></h2></div>
    <div>${faq([["What does the drawing show?", "Rooms with sizes, walls, doors, windows, stairs and pillar positions."], ["Can I ask for Vastu placement?", "Yes. It asks for the kitchen in the south-east and the main bedroom in the south-west where the plot allows."], ["Can I build from this plan?", "No. It is a concept layout. An architect and a structural engineer must check it against your local building rules."]])}</div></section>
    <section class="closing"><h2>Your plot is <em>enough to begin.</em></h2><a class="btn go big" href="/map-genre/">Start your plan <span aria-hidden="true">↗</span></a></section>`],
  how: ["How it works", () => head("From numbers to layouts.", "Four steps run each time you generate a plan.")
    + `<h2>The steps</h2>` + steps([["Read", "Your plot, setbacks, facing, weather and the rooms on each floor."], ["Arrange", "Rooms, stairs and corridors are tried in several patterns."], ["Check", "Pillars, doors, windows and room proportions are reviewed."], ["Rank", "Each layout gets a score, and the best ones are shown."]])
    + `<h2>How big can each room be?</h2><div class="panel"><input type="range" id="bed" min="9" max="25" value="12" aria-label="Bedroom area"><h3 id="bedOut"></h3><div id="ratios"></div></div>
    <h2>Wall thickness by weather</h2>${list([["Hot or rainy", "Outer walls 30 cm, inner 11.5 cm"], ["Humid", "Outer walls 23 cm, inner 11.5 cm"], ["Cold", "Outer walls 35 cm, inner 15 cm"]])}`],
  help: ["Help", () => head("Make your first plan.", "It takes a few minutes.")
    + `<h2>Four steps</h2>` + steps([["Plot", "Enter width, length, facing and weather, or pick a sample."], ["Rooms", "Choose the number of floors, then the rooms on each."], ["Generate", "Compare the designs and pick one."], ["Download", "Save a floor as a PNG. You sign in first, with a code sent by e-mail."]])
    + `<h2>Questions</h2>` + faq([["Why is a room smaller than I expected?", "It is kept in proportion to the bedrooms on that floor."], ["How do I get a store room?", "Enter the number of store rooms for that floor."], ["The code did not arrive.", "Check spam, wait a minute and try again."], ["The first plan is slow.", "The server may be waking up. Try again after a minute."],
      ["Can I build from this plan?", "No. It is a concept layout. An architect and a structural engineer must check it against your local building rules."], ["What happens to my password?", "It is stored hashed, never as plain text."]])],
  about: ["About us", () => head("Built by two people.", "Pyxelplot is developed in the open on GitHub.")
    + `<h2>The team</h2><div class="points">${[["Mudit Gupta", "MuditGupta25"], ["Bhavya Diwakar", "diwakarbhavya1259"]].map(([n, u]) => `<div><h3>${n}</h3><a class="btn" href="https://github.com/${u}">GitHub</a></div>`).join("")}</div>`],
};
const OLD_LINKS = { idea: "overview", rooms: "how", manual: "help", info: "help" };

function ratios() {
  const bed = +$("bed").value;
  $("bedOut").textContent = `Bedroom: ${bed} m²`;
  $("ratios").innerHTML = [["Living room", 1, 2.5], ["Kitchen", 0.5, 1], ["Balcony", 0.5, 2], ["Store room", 0, 1]]
    .map(([n, lo, hi]) => `<p>${n}: ${lo ? (bed * lo).toFixed(1) + " to " : "up to "}${(bed * hi).toFixed(1)} m²</p><div class="bar" style="width:${(bed * hi) / 62.5 * 100}%"></div>`).join("");
}
function route() {
  const hash = location.hash.slice(1);
  const key = PAGES[hash] ? hash : OLD_LINKS[hash] || "overview";
  $("page").innerHTML = PAGES[key][1]();
  $("side").innerHTML = Object.entries(PAGES).map(([k, [t]]) => `<a href="#${k}" class="${k === key ? "on" : ""}">${t}</a>`).join("");
  if (key === "how") { $("bed").oninput = ratios; ratios(); }
  scrollTo(0, 0);
}

const themeLabel = () => { $("theme").textContent = document.documentElement.dataset.theme === "dark" ? "Light mode" : "Dark mode"; };
$("theme").onclick = () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("pyxelplot:theme", next); } catch {}
  themeLabel();
};
themeLabel();

let mode = "signin", step = 1, user = null;
async function call(path, body) {
  const t = localStorage.getItem("pp_token");
  const r = await fetch(API + path, { method: body ? "POST" : "GET", headers: { "Content-Type": "application/json", ...(t && { Authorization: "Bearer " + t }) }, body: body && JSON.stringify(body) });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || "Please sign in.");
  return d;
}
function show(m, s = 1) {
  mode = m; step = s;
  $("title").textContent = s === 2 ? "Check your e-mail" : m === "signup" ? "Create account" : "Sign in";
  $("creds").hidden = s === 2; $("code").hidden = s === 1; $("code").required = s === 2; $("name").hidden = m !== "signup";
  $("email").required = $("password").required = s === 1;
  $("send").textContent = s === 2 ? "Verify code" : "Send code";
  $("swap").textContent = m === "signup" ? "I have an account" : "Create account";
  $("msg").textContent = "";
  if (s === 1) $("code").value = "";
  if (!$("box").open) $("box").showModal();
}
function nav() {
  $("nav").innerHTML = (user ? `<button id="out">Sign out</button>` : `<button id="in">Sign in</button><button id="up">Sign up</button>`);
  if (user) $("out").onclick = async () => { await call("/auth/logout", {}).catch(() => {}); localStorage.removeItem("pp_token"); user = null; nav(); };
  else { $("in").onclick = () => show("signin"); $("up").onclick = () => show("signup"); }
}
$("swap").onclick = () => show(mode === "signin" ? "signup" : "signin");
const close = () => { $("box").close(); if (embed) parent.postMessage("pp-close", location.origin); };
$("close").onclick = close;
$("box").oncancel = (e) => { e.preventDefault(); close(); };
$("form").onsubmit = async (e) => {
  e.preventDefault();
  $("send").disabled = true; $("msg").textContent = "Please wait…";
  try {
    if (step === 1) {
      await call("/auth/" + mode, { name: $("name").value, email: $("email").value, password: $("password").value });
      show(mode, 2); $("msg").textContent = "We sent a 6-digit code.";
    } else {
      const d = await call("/auth/verify", { email: $("email").value, code: $("code").value });
      localStorage.setItem("pp_token", d.token);
      $("box").close(); user = true; nav();
    }
  } catch (err) {
    $("msg").textContent = err instanceof TypeError ? "Cannot reach the server. Try again in a minute." : err.message;
  }
  $("send").disabled = false;
};
addEventListener("hashchange", route);
route(); nav();
if (embed) { document.body.className = "embed"; show("signin"); }
else call("/auth/me").then((d) => { user = d.name; nav(); }).catch(() => {});
