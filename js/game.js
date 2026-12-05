// Extra countries that only appear as wrong answers
const DECOYS = ["Italy", "France", "Egypt", "Australia", "Kenya", "Turkey", "Greece", "Sweden", "Nigeria", "Thailand"];
const AI_API_URL = window.MADE_IN_AI_API || "";

const $ = id => document.getElementById(id);
const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\b(the|a|an)\b/g, " ").replace(/\s+/g, " ").trim();
const shuf = a => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
})[char]);

let O, L, COUNTRIES, deck = [], qi = 0, score = 0, streak = 0, best = 0;
let cur, currentThings = [], found = new Set();

function sourceMarkup(sources = []) {
  const links = sources
    .filter(source => source && typeof source.title === "string" &&
      typeof source.url === "string" &&
      /^https:\/\/en\.wikipedia\.org\/\?curid=\d+$/.test(source.url))
    .map(source => `<a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title)}</a>`);
  return links.length ? `<div class="sources">Sources: ${links.join("")}</div>` : "";
}

function setMessage(element, message, sources = []) {
  element.textContent = message;
  const validSources = sources.filter(source => source && typeof source.title === "string" &&
    typeof source.url === "string" &&
    /^https:\/\/en\.wikipedia\.org\/\?curid=\d+$/.test(source.url));
  if (!validSources.length) return;

  const wrapper = document.createElement("span");
  wrapper.className = "sources";
  wrapper.appendChild(document.createTextNode("Sources: "));
  validSources.forEach((source, index) => {
    if (index) wrapper.appendChild(document.createTextNode(" "));
    const link = document.createElement("a");
    link.href = source.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = source.title;
    wrapper.appendChild(link);
  });
  element.appendChild(wrapper);
}

async function askAI(path, payload) {
  if (!AI_API_URL.trim()) {
    throw new Error("AI is not connected yet. Deploy the free Worker and add its URL in js/config.js.");
  }

  let base;
  try {
    base = new URL(AI_API_URL);
  } catch {
    throw new Error("The AI Worker URL in js/config.js is invalid.");
  }
  if (base.protocol !== "https:") {
    throw new Error("The AI Worker URL must use HTTPS.");
  }

  const response = await fetch(`${base.origin}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const text = await response.text();
  let result;
  try {
    result = JSON.parse(text);
  } catch {
    throw new Error("The AI service returned an invalid response.");
  }
  if (!response.ok) {
    throw new Error(result.error || `AI request failed (${response.status}).`);
  }
  return result;
}

function renderQuestion(question) {
  const others = shuf(COUNTRIES.filter(country => country !== question.country)).slice(0, 3);
  const options = shuf([question.country, ...others]);
  $("q").innerHTML = `<span class="kind">${escapeHtml(question.category || "Origin")}</span>
    <div class="big">${escapeHtml(question.item)}</div>
    <div class="opts">${options.map(country => `<button class="opt" data-c="${escapeHtml(country)}">${escapeHtml(country)}</button>`).join("")}</div>
    <div class="reveal" id="rv1" aria-live="polite"></div><div id="nx1"></div>`;
  $("q").querySelectorAll(".opt").forEach(button => {
    button.onclick = () => pick(button, question);
  });
}

function showQ() {
  if (qi >= deck.length) {
    deck = shuf(O);
    qi = 0;
  }
  renderQuestion(deck[qi]);
}

function pick(button, question) {
  const answer = question.country;
  const correct = button.dataset.c === answer;
  document.querySelectorAll("#q .opt").forEach(option => {
    option.disabled = true;
    if (option.dataset.c === answer) option.classList.add("right");
  });
  if (!correct) button.classList.add("wrong");
  if (correct) {
    score++;
    streak++;
    best = Math.max(best, streak);
  } else {
    streak = 0;
  }
  $("sc").textContent = score;
  $("st").textContent = streak;
  $("bs").textContent = best;
  $("rv1").innerHTML = `<div class="stamp hit"><small>${correct ? "Verified" : "Origin"}</small>${escapeHtml(answer)}</div>
    <p class="fact">${correct ? "Correct. " : "Not quite. "}${escapeHtml(question.fact || "")}${sourceMarkup(question.sources)}</p>`;
  $("nx1").innerHTML = '<button class="go" id="nb" type="button">Next item</button>';
  $("nb").onclick = () => {
    qi++;
    showQ();
  };
  $("nb").focus();
}

function newCountry() {
  const names = Object.keys(L);
  let country;
  do {
    country = names[Math.floor(Math.random() * names.length)];
  } while (country === cur && names.length > 1);
  cur = country;
  currentThings = L[cur].slice();
  found = new Set();
  $("cn").textContent = cur;
  $("gm").textContent = "";
  $("gi").value = "";
  render(false);
  $("gi").focus();
}

function render(all) {
  $("fd").textContent = found.size;
  $("tt").textContent = currentThings.length;
  $("ch").innerHTML = currentThings.map((thing, index) => {
    if (found.has(index)) {
      return `<span class="chip">${escapeHtml(thing.name)}<small>${escapeHtml(thing.category || "")}</small></span>`;
    }
    return all ? `<span class="chip miss">${escapeHtml(thing.name)}</span>` : "";
  }).join("");
}

function renderAiQuestionStatus(message) {
  $("aiStatus").textContent = message;
}

$("aqf").onsubmit = async event => {
  event.preventDefault();
  const button = $("aqf").querySelector('button[type="submit"]');
  const countryInput = $("aiCountry").value.trim();
  const country = countryInput || O[Math.floor(Math.random() * O.length)].country;
  button.disabled = true;
  renderAiQuestionStatus(`Finding sources and creating a question about ${country}…`);
  try {
    const result = await askAI("/api/question", { country });
    if (!result.available) {
      renderAiQuestionStatus(result.reason || "I couldn't find enough reliable evidence for a question. Try another country.");
      return;
    }
    renderQuestion(result);
    renderAiQuestionStatus(`AI question created about ${result.country}. Its sources appear after you answer.`);
  } catch (error) {
    renderAiQuestionStatus(error.message);
  } finally {
    button.disabled = false;
  }
};

$("gf").onsubmit = async event => {
  event.preventDefault();
  const guess = $("gi").value.trim();
  if (!guess) return;
  const normalizedGuess = norm(guess);
  const index = currentThings.findIndex(thing =>
    [thing.name, ...(thing.aliases || [])].some(name => norm(name) === normalizedGuess));

  if (index >= 0) {
    if (found.has(index)) {
      setMessage($("gm"), "You already found that one.");
    } else {
      found.add(index);
      setMessage($("gm"), found.size === currentThings.length
        ? "All found. Try the next country."
        : `Yes! ${currentThings[index].name} comes from ${cur}.`);
    }
    $("gi").value = "";
    render(false);
    return;
  }

  const country = cur;
  const submitButton = $("gf").querySelector('button[type="submit"]');
  submitButton.disabled = true;
  $("nx2").disabled = true;
  setMessage($("gm"), `Checking sources for “${guess}”…`);
  try {
    const result = await askAI("/api/check", { country, guess });
    if (cur !== country) return;
    if (result.verdict === "correct") {
      const item = {
        name: result.item || guess,
        category: result.category || "AI verified",
        aliases: []
      };
      const itemName = norm(item.name);
      const existingIndex = currentThings.findIndex(thing =>
        [thing.name, ...(thing.aliases || [])].some(name => norm(name) === itemName));
      if (existingIndex >= 0) {
        found.add(existingIndex);
        setMessage($("gm"), `Yes! ${currentThings[existingIndex].name} comes from ${country}.`, result.sources);
      } else {
        currentThings.push(item);
        found.add(currentThings.length - 1);
        setMessage($("gm"), `Yes! ${item.name} is supported as an origin from ${country}.`, result.sources);
      }
      render(false);
    } else if (result.verdict === "incorrect") {
      setMessage($("gm"), result.explanation || `I found evidence that ${guess} is not from ${country}.`, result.sources);
    } else {
      setMessage($("gm"), result.explanation || `I couldn't verify ${guess} as coming from ${country}. It may still be true.`, result.sources);
    }
  } catch (error) {
    setMessage($("gm"), error.message);
  } finally {
    $("gi").value = "";
    submitButton.disabled = false;
    $("nx2").disabled = false;
  }
};

$("rv").onclick = () => render(true);
$("nx2").onclick = newCountry;

function tab(number) {
  $("m1").classList.toggle("hidden", number !== 1);
  $("m2").classList.toggle("hidden", number !== 2);
  $("t1").setAttribute("aria-selected", number === 1);
  $("t2").setAttribute("aria-selected", number === 2);
  if (number === 2 && !cur && L) newCountry();
}

$("t1").onclick = () => tab(1);
$("t2").onclick = () => tab(2);

async function init() {
  try {
    const get = async url => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Could not load ${url}`);
      return response.json();
    };
    [O, L] = await Promise.all([get("data/origins.json"), get("data/countries.json")]);
    COUNTRIES = [...new Set(O.map(item => item.country).concat(DECOYS))];
    deck = shuf(O);
    showQ();
  } catch {
    $("q").innerHTML = '<p class="end">Couldn’t load the game data.</p><p>Serve the site with <code>npx serve</code> or <code>python -m http.server</code>, then open the address it prints.</p>';
  }
}

init();
