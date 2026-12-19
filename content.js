const MESSAGE_SOURCE = "glasstube";
const DEFAULT_STATE = {
  detectedName: "",
  customName: "",
  firstNameOnly: true,
  showVideoPopup: true
};

const state = { ...DEFAULT_STATE };
const dismissedVideos = new Set();
let storageLoaded = false;
let currentPopupVideoId = "";
const buttonTimers = new WeakMap();

document.documentElement.style.setProperty(
  "--mn-wallpaper",
  `url(${chrome.runtime.getURL("peaks.jpg")})`
);

function cleanName(raw) {
  if (typeof raw !== "string") return "";
  return raw.replace(/\s+/g, " ").trim().slice(0, 60);
}

function getDisplayName() {
  const custom = cleanName(state.customName);
  if (custom) return custom;

  const detected = cleanName(state.detectedName);
  if (!detected) return "";

  return state.firstNameOnly ? detected.split(/\s+/)[0] : detected;
}

function greeting(hasName) {
  const h = new Date().getHours();
  let phrase = "Good evening";
  if (h < 12) phrase = "Good morning";
  else if (h < 18) phrase = "Good afternoon";
  return hasName ? `${phrase},` : phrase;
}

function makeDiv(className, text) {
  const el = document.createElement("div");
  el.className = className;
  el.textContent = text;
  return el;
}

function formattedDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric"
  });
}

function updateHero(hero = document.getElementById("mn-hero")) {
  if (!hero) return;

  const displayName = getDisplayName();
  const dateEl = hero.querySelector(".mn-date");
  const hiEl = hero.querySelector(".mn-hi");
  const nameEl = hero.querySelector(".mn-name");

  if (dateEl) dateEl.textContent = formattedDate();
  if (hiEl) hiEl.textContent = greeting(Boolean(displayName));
  if (nameEl) nameEl.textContent = displayName;
}

function buildHero() {
  const displayName = getDisplayName();
  const hero = document.createElement("div");
  hero.id = "mn-hero";
  hero.append(
    makeDiv("mn-date", formattedDate()),
    makeDiv("mn-hi", greeting(Boolean(displayName))),
    makeDiv("mn-name", displayName),
    makeDiv("mn-rec", "Recommended")
  );
  return hero;
}

function saveDetectedName(raw) {
  const next = cleanName(raw);
  if (next === state.detectedName) return;

  state.detectedName = next;
  chrome.storage.local.set({ detectedName: next });
  updateHero();
}

// Fallback: if the user opens YouTube's account menu, capture their name from the DOM.
function checkAccountMenuDom() {
  const el = document.querySelector("ytd-active-account-header-renderer #account-name");
  if (!el) return;
  const text = cleanName(el.textContent);
  if (text && text !== state.detectedName) {
    saveDetectedName(text);
  }
}

function getCurrentVideo() {
  if (location.pathname !== "/watch") return null;
  const id = new URLSearchParams(location.search).get("v")?.trim();
  if (!id) return null;
  return {
    id,
    url: `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`
  };
}

function getCurrentVideoTitle() {
  const heading = document.querySelector("ytd-watch-metadata h1 yt-formatted-string");
  const headingText = heading?.textContent?.replace(/\s+/g, " ").trim();
  if (headingText) return headingText;

  return document.title.replace(/\s*-\s*YouTube$/i, "").replace(/^\(\d+\)\s*/, "").trim();
}

function formatTimestamp(totalSeconds) {
  const secs = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback.
  }

  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    area.style.pointerEvents = "none";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

function flashButton(button, tempText, fallbackText) {
  const prev = buttonTimers.get(button);
  if (prev) clearTimeout(prev);

  button.textContent = tempText;
  const timer = setTimeout(() => {
    button.textContent = fallbackText;
    buttonTimers.delete(button);
  }, 1800);
  buttonTimers.set(button, timer);
}

function buildVideoPopup(video) {
  const popup = document.createElement("aside");
  popup.id = "mn-link-popup";
  popup.setAttribute("aria-label", "GlassTube video link");

  const header = document.createElement("div");
  header.className = "mn-popup-header";

  const badge = document.createElement("span");
  badge.className = "mn-popup-badge";
  badge.textContent = "GlassTube · Video link";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "mn-popup-close";
  closeBtn.setAttribute("aria-label", "Dismiss for this video");
  closeBtn.textContent = "×";

  header.append(badge, closeBtn);

  const title = makeDiv("mn-popup-title", getCurrentVideoTitle() || "Current YouTube video");
  const urlBox = makeDiv("mn-popup-url", video.url);

  const actions = document.createElement("div");
  actions.className = "mn-popup-actions";

  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.className = "mn-popup-btn primary";
  copyBtn.textContent = "Copy link";

  const copyTimeBtn = document.createElement("button");
  copyTimeBtn.type = "button";
  copyTimeBtn.className = "mn-popup-btn secondary";
  copyTimeBtn.textContent = "Copy at time";

  const skipBtn = document.createElement("button");
  skipBtn.type = "button";
  skipBtn.className = "mn-popup-btn ghost";
  skipBtn.textContent = "Skip";

  const dismiss = () => {
    dismissedVideos.add(currentPopupVideoId || video.id);
    popup.remove();
  };

  closeBtn.addEventListener("click", dismiss);
  skipBtn.addEventListener("click", dismiss);

  copyBtn.addEventListener("click", async () => {
    const activeVideo = getCurrentVideo();
    if (!activeVideo) return;
    const ok = await copyText(activeVideo.url);
    flashButton(copyBtn, ok ? "Copied!" : "Failed", "Copy link");
  });

  copyTimeBtn.addEventListener("click", async () => {
    const activeVideo = getCurrentVideo();
    if (!activeVideo) return;
    const player = document.querySelector("video.html5-main-video");
    const secs = player ? Math.floor(player.currentTime || 0) : 0;
    const targetUrl = secs > 0 ? `${activeVideo.url}&t=${secs}s` : activeVideo.url;
    const ok = await copyText(targetUrl);
    const label = ok ? (secs > 0 ? `Copied ${formatTimestamp(secs)}` : "Copied!") : "Failed";
    flashButton(copyTimeBtn, label, "Copy at time");
  });

  actions.append(copyBtn, copyTimeBtn, skipBtn);
  popup.append(header, title, urlBox, actions);
  return popup;
}

function syncVideoPopup() {
  const existing = document.getElementById("mn-link-popup");

  if (!storageLoaded || !state.showVideoPopup) {
    if (existing) existing.remove();
    currentPopupVideoId = "";
    return;
  }

  const video = getCurrentVideo();
  if (!video || dismissedVideos.has(video.id)) {
    if (existing) existing.remove();
    currentPopupVideoId = video ? video.id : "";
    return;
  }

  if (existing && currentPopupVideoId === video.id) {
    const titleEl = existing.querySelector(".mn-popup-title");
    const urlEl = existing.querySelector(".mn-popup-url");
    const nextTitle = getCurrentVideoTitle();
    if (titleEl && nextTitle && titleEl.textContent !== nextTitle) {
      titleEl.textContent = nextTitle;
    }
    if (urlEl && urlEl.textContent !== video.url) {
      urlEl.textContent = video.url;
    }
    return;
  }

  if (existing) existing.remove();
  if (!document.body) return;

  currentPopupVideoId = video.id;
  document.body.appendChild(buildVideoPopup(video));
}

// Adds the hero on the home page, removes it everywhere else.
function syncHero() {
  checkAccountMenuDom();
  syncVideoPopup();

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

// Load saved settings and cached account name immediately.
chrome.storage.local.get(DEFAULT_STATE, (stored) => {
  state.detectedName = cleanName(stored.detectedName);
  state.customName = cleanName(stored.customName);
  state.firstNameOnly = stored.firstNameOnly !== false;
  state.showVideoPopup = stored.showVideoPopup !== false;
  storageLoaded = true;
  updateHero();
  syncVideoPopup();
});

// Keep open tabs in sync when settings or detected name change.
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "local") return;
  if (changes.detectedName) state.detectedName = cleanName(changes.detectedName.newValue);
  if (changes.customName) state.customName = cleanName(changes.customName.newValue);
  if (changes.firstNameOnly) state.firstNameOnly = changes.firstNameOnly.newValue !== false;
  if (changes.showVideoPopup) state.showVideoPopup = changes.showVideoPopup.newValue !== false;
  updateHero();
  syncVideoPopup();
});

// Receive account name detected by account-name.js (MAIN world).
window.addEventListener("message", (event) => {
  if (event.source !== window || event.origin !== location.origin) return;
  if (event.data?.source !== MESSAGE_SOURCE || event.data?.type !== "account-name") return;

  if (event.data.loggedIn === false) {
    saveDetectedName("");
    return;
  }

  const name = cleanName(event.data.name);
  if (name) saveDetectedName(name);
});

// Allow the toolbar popup to request a fresh lookup from YouTube.
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "glasstube-refresh-name") return;
  window.postMessage({ source: MESSAGE_SOURCE, type: "request-account-name" }, location.origin);
  sendResponse({ ok: true });
});

// YouTube is a single-page app, so the page never truly reloads.
// Listen for its navigation event, plus a throttled observer as backup.
document.addEventListener("yt-navigate-finish", syncHero);

let queued = false;
new MutationObserver(() => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; syncHero(); });
}).observe(document.documentElement, { childList: true, subtree: true });
