// Change this to whatever name you want in the greeting
const USER_NAME = "Farhan";

document.documentElement.style.setProperty(
  "--mn-wallpaper",
  `url(${chrome.runtime.getURL("peaks.jpg")})`
);

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning,";
  if (h < 18) return "Good afternoon,";
  return "Good evening,";
}

function makeDiv(className, text) {
  const el = document.createElement("div");
  el.className = className;
  el.textContent = text;
  return el;
}

function buildHero() {
  const hero = document.createElement("div");
  hero.id = "mn-hero";
  hero.append(
    makeDiv("mn-date", new Date().toLocaleDateString("en-US",
      { weekday: "long", month: "long", day: "numeric" })),
    makeDiv("mn-hi", greeting()),
    makeDiv("mn-name", USER_NAME),
    makeDiv("mn-rec", "Recommended")
  );
  return hero;
}

// Adds the hero on the home page, removes it everywhere else
function syncHero() {
  const existing = document.getElementById("mn-hero");

  if (location.pathname !== "/") {
    if (existing) existing.remove();
    return;
  }
  if (existing) return;

  const grid = document.querySelector(
    'ytd-browse[page-subtype="home"] ytd-rich-grid-renderer'
  );
  if (grid) grid.parentElement.insertBefore(buildHero(), grid);
}

// YouTube is a single-page app, so the page never truly reloads.
// Listen for its navigation event, plus a throttled observer as backup.
document.addEventListener("yt-navigate-finish", syncHero);

let queued = false;
new MutationObserver(() => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; syncHero(); });
}).observe(document.documentElement, { childList: true, subtree: true });