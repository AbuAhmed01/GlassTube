const DEFAULT_STATE = {
  detectedName: "",
  customName: "",
  firstNameOnly: true,
  showVideoPopup: true
};

const previewHiEl = document.getElementById("preview-hi");
const previewNameEl = document.getElementById("preview-name");
const detectedNameEl = document.getElementById("detected-name");
const firstNameToggle = document.getElementById("first-name-only");
const showVideoPopupToggle = document.getElementById("show-video-popup");
const customNameInput = document.getElementById("custom-name");
const customForm = document.getElementById("custom-form");
const resetBtn = document.getElementById("reset-btn");
const refreshBtn = document.getElementById("refresh-btn");
const statusEl = document.getElementById("status");

const state = { ...DEFAULT_STATE };
let statusTimer;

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

function setStatus(message) {
  clearTimeout(statusTimer);
  statusEl.textContent = message;
  if (message) {
    statusTimer = setTimeout(() => {
      statusEl.textContent = "";
    }, 3000);
  }
}

function render() {
  const displayName = getDisplayName();
  previewHiEl.textContent = greeting(Boolean(displayName));
  previewNameEl.textContent = displayName;
  detectedNameEl.textContent = state.detectedName || "Not detected yet — open YouTube signed in";
  firstNameToggle.checked = state.firstNameOnly;
  showVideoPopupToggle.checked = state.showVideoPopup;
  if (document.activeElement !== customNameInput) {
    customNameInput.value = state.customName;
  }
}

chrome.storage.local.get(DEFAULT_STATE, (stored) => {
  state.detectedName = cleanName(stored.detectedName);
  state.customName = cleanName(stored.customName);
  state.firstNameOnly = stored.firstNameOnly !== false;
  state.showVideoPopup = stored.showVideoPopup !== false;
  render();
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "local") return;
  if (changes.detectedName) state.detectedName = cleanName(changes.detectedName.newValue);
  if (changes.customName) state.customName = cleanName(changes.customName.newValue);
  if (changes.firstNameOnly) state.firstNameOnly = changes.firstNameOnly.newValue !== false;
  if (changes.showVideoPopup) state.showVideoPopup = changes.showVideoPopup.newValue !== false;
  render();
});

firstNameToggle.addEventListener("change", () => {
  state.firstNameOnly = firstNameToggle.checked;
  chrome.storage.local.set({ firstNameOnly: state.firstNameOnly }, () => {
    setStatus("Preference saved.");
  });
  render();
});

showVideoPopupToggle.addEventListener("change", () => {
  state.showVideoPopup = showVideoPopupToggle.checked;
  chrome.storage.local.set({ showVideoPopup: state.showVideoPopup }, () => {
    setStatus(state.showVideoPopup ? "Video link popup enabled." : "Video link popup hidden.");
  });
  render();
});

customForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.customName = cleanName(customNameInput.value);
  customNameInput.value = state.customName;
  chrome.storage.local.set({ customName: state.customName }, () => {
    setStatus(state.customName ? "Custom name saved." : "Using your YouTube name.");
  });
  render();
});

resetBtn.addEventListener("click", () => {
  state.customName = "";
  customNameInput.value = "";
  chrome.storage.local.set({ customName: "" }, () => {
    setStatus("Switched back to YouTube name.");
  });
  render();
});

refreshBtn.addEventListener("click", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs?.[0];
    if (!tab?.id) {
      setStatus("Open YouTube in the active tab to refresh.");
      return;
    }

    chrome.tabs.sendMessage(tab.id, { type: "glasstube-refresh-name" }, () => {
      if (chrome.runtime.lastError) {
        setStatus("Switch to a YouTube tab and try again.");
      } else {
        setStatus("Refreshing from YouTube...");
      }
    });
  });
});
