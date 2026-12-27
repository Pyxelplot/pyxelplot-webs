const $ = (id) => document.getElementById(id);
const API = ["localhost", "127.0.0.1"].includes(location.hostname) ? "http://127.0.0.1:8002" : "https://pyxelplot-backend.onrender.com";
const embed = new URLSearchParams(location.search).has("embed");
const cards = (list) => `<div class="grid">${list.map(([h, p]) => `<div class="card"><h3>${h}</h3><p>${p}</p></div>`).join("")}</div>`;
const faq = (list) => list.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("");
const head = (tag, h, p) => `<div><span class="tag">${tag}</span><h1>${h}</h1><p>${p}</p></div>`;
const open = `<a class="btn go" href="/map-genre/">Open Map Genre</a>`;
const plan = `<svg viewBox="0 0 400 420" role="img" aria-label="Sample floor plan"><rect x="20" y="20" width="220" height="180"/><rect x="240" y="20" width="140" height="180"/><rect x="20" y="200" width="220" height="200"/><rect x="240" y="200" width="140" height="80"/>
<path pathLength="1" d="M20 20H380V400H20Z"/><path pathLength="1" d="M240 20V400M20 200H380M240 280H380M265 300H360M265 320H360M265 340H360M265 360H360M265 380H360"/>
<text x="130" y="115">Living room</text><text x="310" y="115">Kitchen</text><text x="130" y="305">Bedroom</text><text x="310" y="245">Bath</text><text x="310" y="296">Stairs</text></svg>`;

const PAGES = {
  overview: ["Overview", () => `<div class="hero">${head("FLOOR PLAN GENERATOR", "Your plot, drawn into <em>a home.</em>", "Give the plot size, climate and the rooms you want on each floor. Pyxelplot proposes layouts with walls, stairs and columns placed.")}${plan}</div>
    <div>${open} <a class="btn" href="#manual">Read the manual</a></div>
    <h2>What it handles</h2>${cards([["Floor by floor", "A shop below and a home above, or any other mix."], ["Climate-aware walls", "Thick outer walls, thinner inner walls."], ["Balanced rooms", "Room sizes follow the bedroom size."], ["Stairs and columns", "Stair steps follow floor height, and columns avoid the middle of small rooms."]])}`],
  idea: ["Idea", () => head("WHY IT EXISTS", "See the house <em>before</em> the drawing board.", "Most families begin with a plot and a list of wishes, not a drawing. Pyxelplot turns that list into layouts you can compare, so the talk with an architect starts from something visible.")
    + cards([["The problem", "Rooms sketched by hand often end up too big, too small or without a sensible place for stairs."], ["The approach", "Apply proportion, wall and structure rules automatically, then show several options."], ["The aim", "A tool simple enough for anyone to use."]])],
  how: ["How it works", () => head("THE ENGINE", "From numbers to <em>layouts.</em>", "Four stages run each time you press Generate.")
    + cards([["1. Read", "Plot, setbacks, facing, weather and rooms per floor."], ["2. Arrange", "Rooms, stairs and corridors are tried in several patterns."], ["3. Check", "Columns, doors, windows and room proportions are reviewed."], ["4. Rank", "Each layout gets a score, and the best ones are shown."]])],
  rooms: ["Room guide", () => head("TRY IT", "How big can each room <em>be?</em>", "Move the slider to set a bedroom size.")
    + `<div class="card"><input type="range" id="bed" min="9" max="25" value="12" aria-label="Bedroom area"><h3 id="bedOut"></h3><div id="ratios"></div></div>
    <h2>Wall thickness by weather</h2>${cards([["Hot, rainy", "Outer 30 cm, inner 11.5 cm"], ["Humid", "Outer 23 cm, inner 11.5 cm"], ["Cold", "Outer 35 cm, inner 15 cm"]])}`],
  manual: ["User manual", () => head("STEP BY STEP", "Make your first <em>plan.</em>", "It takes four steps.")
    + cards([["1. Plot", "Enter width, length, facing and weather."], ["2. Floors", "Choose the number of floors, then fill in each one."], ["3. Generate", "Compare the options and pick one."], ["4. Download", "Open the full plan. Downloading the PNG asks you to sign in."]])
    + `<h2>Questions</h2>` + faq([["Why is a room smaller than I expected?", "It is kept in proportion to the bedrooms on that floor."], ["How do I get a store room?", "Enter the number of store rooms for that floor."], ["The code did not arrive.", "Check spam, wait a minute and try again."], ["The first Generate is slow.", "The server may be waking up. Try again after a minute."]])],
  about: ["About us", () => head("THE TEAM", "Built by <em>two</em> people.", "Pyxelplot is developed in the open on GitHub.")
    + cards([["Mudit Gupta", `<a class="btn" href="https://github.com/MuditGupta25">GitHub</a>`], ["Bhavya Diwakar", `<a class="btn" href="https://github.com/diwakarbhavya1259">GitHub</a>`]])],
  info: ["Info", () => head("GOOD TO KNOW", "What it can and <em>cannot</em> do.", "Please read this before building anything.")
    + cards([["It can", "Suggest concept layouts and export them as a picture or data."], ["It cannot", "Replace an architect, a structural engineer or local building rules."], ["Your account", "Passwords are stored hashed. A one-time code confirms each sign-in."]])],
};

function ratios() {
  const bed = +$("bed").value;
  $("bedOut").textContent = `Bedroom: ${bed} m²`;
  $("ratios").innerHTML = [["Living room", 1, 2.5], ["Kitchen", 0.5, 1], ["Balcony", 0.5, 2], ["Store room", 0, 1]]
    .map(([n, lo, hi]) => `<p>${n}: ${lo ? (bed * lo).toFixed(1) + " to " : "up to "}${(bed * hi).toFixed(1)} m²</p><div class="bar" style="width:${(bed * hi) / 62.5 * 100}%"></div>`).join("");
}
function route() {
  const key = PAGES[location.hash.slice(1)] ? location.hash.slice(1) : "overview";
  $("page").innerHTML = PAGES[key][1]();
  $("crumb").textContent = `Pyxelplot › ${PAGES[key][0]}`;
  $("side").innerHTML = Object.entries(PAGES).map(([k, [t]]) => `<a href="#${k}" class="${k === key ? "on" : ""}">${t}</a>`).join("");
  if (key === "rooms") { $("bed").oninput = ratios; ratios(); }
  scrollTo(0, 0);
}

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
  if (!$("box").open) $("box").showModal();
}
function nav() {
  $("nav").innerHTML = (user ? `<button id="out">Sign out</button>` : `<button id="in">Sign in</button><button id="up">Sign up</button>`) + open;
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
