/**
 * Leaderboard client-side logic.
 * Renders the board, handles add-to-board, and theme toggle.
 */

const seed = [
  { n: "@orynth.builds", name: "Orynth", v: true, price: 12716, followers: "4.2M" },
  { n: "@crowdreply.io", name: "CrowdReply", v: false, price: 12711, followers: "1.8M" },
  { n: "@outrank.so", name: "Outrank", v: false, price: 12664, followers: "980K" },
  { n: "@trycomp.ai", name: "TryComp", v: true, price: 10000, followers: "1.1M" },
  { n: "@lathire.com", name: "LatHire", v: false, price: 3122, followers: "95K" },
  { n: "@pumpfuncoin", name: "PumpFunCoin", v: false, price: 3121, followers: "620K" },
  { n: "@mytb.ai", name: "MyTB", v: false, price: 2999, followers: "48K" },
  { n: "@joinklover", name: "Klover", v: true, price: 2000, followers: "620K" },
  { n: "@peptiprices", name: "PeptiPrices", v: false, price: 1275, followers: "33K" },
  { n: "@evomarketing.co", name: "Evo Marketing", v: false, price: 1250, followers: "57K" },
];

const iconPalette = [
  "linear-gradient(135deg,#feda75,#d62976)",
  "linear-gradient(135deg,#4f5bd5,#962fbf)",
  "linear-gradient(135deg,#16a34a,#4ade80)",
  "linear-gradient(135deg,#fa7e1e,#f43f5e)",
  "linear-gradient(135deg,#0ea5e9,#6366f1)",
  "linear-gradient(135deg,#8c8c96,#454554)",
];

function iconColor(handle: string): string {
  let h = 0;
  for (let i = 0; i < handle.length; i++) {
    h = ((h * 31) + handle.charCodeAt(i)) >>> 0;
  }
  return iconPalette[h % iconPalette.length];
}

function initials(handle: string): string {
  return handle.replace("@", "")[0].toUpperCase();
}

function igLink(handle: string): string {
  return "https://instagram.com/" + encodeURIComponent(handle.replace("@", "").trim());
}

const boardEl = document.getElementById("board")!;

function render() {
  boardEl.innerHTML = "";
  const sorted = [...seed].sort((a, b) => b.price - a.price);

  sorted.forEach((b: any, i: number) => {
    const rank = i + 1;
    const row = document.createElement("div");
    row.className = "row " + (rank <= 3 ? "top" + rank : "plain") + (b._new ? " new-pulse" : "");
    row.innerHTML = `
      <div class="row-rank">${rank <= 2 ? "#" + rank : rank}</div>
      <a class="row-icon" href="${igLink(b.n)}" target="_blank" rel="noopener noreferrer nofollow" style="background:${iconColor(b.n)}">${initials(b.n)}</a>
      <div class="row-body">
        <div class="row-id">
          <div class="row-name">${b.name || b.n.replace("@", "")}${b.v ? '<span class="verified">✔</span>' : ""}</div>
          <div class="row-handle"><a href="${igLink(b.n)}" target="_blank" rel="noopener noreferrer nofollow">${b.n}</a></div>
        </div>
        <div class="row-stats">
          <div class="row-price">$${b.price.toLocaleString()}</div>
          <div class="row-followers">${b.followers} followers</div>
        </div>
      </div>
    `;
    boardEl.appendChild(row);

    if (rank === 3) {
      const divider = document.createElement("div");
      divider.className = "divider";
      divider.innerHTML = "<span>TOP 3</span>";
      boardEl.appendChild(divider);
    }
  });

  seed.forEach((b: any) => delete b._new);
}

render();

// Add handle
const handleInput = document.getElementById("handleInput") as HTMLInputElement;
const addBtn = document.getElementById("addBtn")!;

addBtn.addEventListener("click", () => {
  const raw = handleInput.value.trim().replace(/^@/, "");
  if (!raw) { handleInput.focus(); return; }
  const handle = "@" + raw;

  const existing = seed.find((b) => b.n.toLowerCase() === handle.toLowerCase());
  if (existing) {
    existing.price += 5;
    (existing as any)._new = true;
  } else {
    seed.push({
      n: handle, name: raw, v: false, price: 5, followers: "—", _new: true
    } as any);
  }
  handleInput.value = "";
  render();
  document.querySelector(".new-pulse")?.scrollIntoView({ behavior: "smooth", block: "center" });
});

handleInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addBtn.click();
});

// Theme toggle
const themeToggle = document.getElementById("themeToggle")!;
const saved = localStorage.getItem("instabid-theme");
if (saved === "dark") {
  document.body.classList.add("dark");
  themeToggle.textContent = "☀";
}
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("instabid-theme", isDark ? "dark" : "light");
  themeToggle.textContent = isDark ? "☀" : "☾";
});
