// ========== STEP 4.1: Riferimenti + set caratteri ==========
const $ = (s) => document.querySelector(s);

const outEl = $("#password");
const copyBtn = $("#copyBtn");
const lenRange = $("#length");
const lenVal = $("#lenVal");
const lowerCb = $("#lower");
const upperCb = $("#upper");
const numbersCb = $("#numbers");
const symbolsCb = $("#symbols");
const noSimilarCb = $("#noSimilar");
const requireEachCb = $("#requireEach");
const meterBar = $("#meterBar");
const meterLabel = $("#meterLabel");
const generateBtn = $("#generateBtn");
const regenerateBtn = $("#regenerateBtn");

// set base
const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  numbers: "0123456789",
  symbols: "!@#$%^&*()_+[]{}<>?,./~`-=|\\:",
};
// caratteri ambigui da rimuovere se richiesto
const SIMILAR = new Set(["0", "O", "o", "1", "l", "I", "|"]);

// ========== STEP 4.2: Utilità ==========
const pick = (str) => str[Math.floor(Math.random() * str.length)];

function shuffle(arr) {
  // Fisher–Yates
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function removeSimilar(str) {
  return [...str].filter((ch) => !SIMILAR.has(ch)).join("");
}

// stima entropia (approx): H ≈ L * log2(poolSize)
function entropyBits(length, poolSize) {
  return Math.round(length * Math.log2(poolSize));
}
function strengthLabel(bits) {
  if (bits < 40) return { label: "Debole", color: "var(--red)", pct: 25 };
  if (bits < 60) return { label: "Discreta", color: "var(--yellow)", pct: 50 };
  if (bits < 80) return { label: "Forte", color: "var(--blue)", pct: 75 };
  return { label: "Molto forte", color: "var(--green)", pct: 100 };
}

// ========== STEP 4.3: Generazione password ==========
function buildPool() {
  let pool = "";
  if (lowerCb.checked) pool += SETS.lower;
  if (upperCb.checked) pool += SETS.upper;
  if (numbersCb.checked) pool += SETS.numbers;
  if (symbolsCb.checked) pool += SETS.symbols;
  if (noSimilarCb.checked) pool = removeSimilar(pool);
  return pool;
}

function generatePassword() {
  const length = Number(lenRange.value);
  let pool = buildPool();
  if (!pool) return ""; // nessun set selezionato

  // Se richiesta “almeno uno per set selezionato”
  const required = [];
  if (requireEachCb.checked) {
    if (lowerCb.checked)
      required.push(
        pick(noSimilarCb.checked ? removeSimilar(SETS.lower) : SETS.lower)
      );
    if (upperCb.checked)
      required.push(
        pick(noSimilarCb.checked ? removeSimilar(SETS.upper) : SETS.upper)
      );
    if (numbersCb.checked)
      required.push(
        pick(noSimilarCb.checked ? removeSimilar(SETS.numbers) : SETS.numbers)
      );
    if (symbolsCb.checked)
      required.push(
        pick(noSimilarCb.checked ? removeSimilar(SETS.symbols) : SETS.symbols)
      );
  }

  // riempi il resto random dal pool
  const remaining = Math.max(0, length - required.length);
  const chars = [...required];
  for (let i = 0; i < remaining; i++) chars.push(pick(pool));

  // mescola e restituisci
  return shuffle(chars).join("");
}

// ========== STEP 4.4: UI handlers ==========
function updateStrengthPreview() {
  const L = Number(lenRange.value);
  const pool = buildPool();
  if (!pool) {
    meterBar.style.width = "0%";
    meterBar.style.background = "var(--red)";
    meterLabel.textContent = "Seleziona almeno un set";
    return;
  }
  const bits = entropyBits(L, new Set(pool).size);
  const s = strengthLabel(bits);
  meterBar.style.width = s.pct + "%";
  meterBar.style.background = s.color;
  meterLabel.textContent = `${s.label} • ~${bits} bit`;
}

function regenerate() {
  const pwd = generatePassword();
  outEl.value = pwd || "";
  updateStrengthPreview();
}

lenRange.addEventListener("input", () => {
  lenVal.textContent = lenRange.value;
  updateStrengthPreview();
});
[lowerCb, upperCb, numbersCb, symbolsCb, noSimilarCb, requireEachCb].forEach(
  (cb) => cb.addEventListener("change", updateStrengthPreview)
);

generateBtn.addEventListener("click", regenerate);
regenerateBtn.addEventListener("click", regenerate);

// copia negli appunti
copyBtn.addEventListener("click", async () => {
  if (!outEl.value) return;
  try {
    await navigator.clipboard.writeText(outEl.value);
    copyBtn.textContent = "Copiata!";
    setTimeout(() => (copyBtn.textContent = "Copia"), 900);
  } catch {
    // fallback
    outEl.select();
    document.execCommand("copy");
  }
});

// init UI
lenVal.textContent = lenRange.value;
updateStrengthPreview();
