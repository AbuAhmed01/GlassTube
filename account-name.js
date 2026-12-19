(() => {
  if (window.__glassTubeAccountNameLoaded) return;
  window.__glassTubeAccountNameLoaded = true;

  const MESSAGE_SOURCE = "glasstube";

  function postResult(payload) {
    window.postMessage(
      { source: MESSAGE_SOURCE, type: "account-name", ...payload },
      location.origin
    );
  }

  function getCookie(name) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]+)`));
    return match ? decodeURIComponent(match[1]) : null;
  }

  async function sha1Hex(text) {
    const bytes = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest("SHA-1", bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  async function buildAuthHeader() {
    const ts = Math.floor(Date.now() / 1000);
    const parts = [];
    const sapisid = getCookie("SAPISID") || getCookie("__Secure-3PAPISID");
    const sapisid1p = getCookie("__Secure-1PAPISID");
    const sapisid3p = getCookie("__Secure-3PAPISID");

    if (sapisid) {
      const hash = await sha1Hex(`${ts} ${sapisid} ${location.origin}`);
      parts.push(`SAPISIDHASH ${ts}_${hash}`);
    }
    if (sapisid1p) {
      const hash = await sha1Hex(`${ts} ${sapisid1p} ${location.origin}`);
      parts.push(`SAPISID1PHASH ${ts}_${hash}`);
    }
    if (sapisid3p) {
      const hash = await sha1Hex(`${ts} ${sapisid3p} ${location.origin}`);
      parts.push(`SAPISID3PHASH ${ts}_${hash}`);
    }

    return parts.join(" ");
  }

  function readTextField(field) {
    if (!field || typeof field !== "object") return "";
    if (typeof field.simpleText === "string") return field.simpleText;
    if (Array.isArray(field.runs)) {
      return field.runs.map((r) => (typeof r?.text === "string" ? r.text : "")).join("");
    }
    return "";
  }

  function cleanName(raw) {
    if (typeof raw !== "string") return "";
    return raw.replace(/\s+/g, " ").trim().slice(0, 60);
  }

  function findAccountName(root) {
    const visited = new WeakSet();

    function walk(node, depth) {
      if (!node || typeof node !== "object" || depth > 14) return "";
      if (visited.has(node)) return "";
      visited.add(node);

      if (node.activeAccountHeaderRenderer?.accountName) {
        const found = cleanName(readTextField(node.activeAccountHeaderRenderer.accountName));
        if (found) return found;
      }

      if (Array.isArray(node)) {
        for (const item of node) {
          const found = walk(item, depth + 1);
          if (found) return found;
        }
        return "";
      }

      for (const value of Object.values(node)) {
        const found = walk(value, depth + 1);
        if (found) return found;
      }
      return "";
    }

    return walk(root, 0);
  }

  function getYtConfig() {
    const cfg = window.ytcfg;
    if (!cfg || typeof cfg.get !== "function") return null;
    return cfg;
  }

  let inflight = false;

  async function detectAndPost(attempt = 0) {
    if (inflight) return;

    const cfg = getYtConfig();
    const loggedIn = cfg ? cfg.get("LOGGED_IN") : undefined;

    if (!cfg || loggedIn === undefined) {
      if (attempt < 15) {
        setTimeout(() => detectAndPost(attempt + 1), 400);
      }
      return;
    }

    if (loggedIn === false) {
      postResult({ loggedIn: false, name: null });
      return;
    }

    const apiKey = cfg.get("INNERTUBE_API_KEY");
    const context = cfg.get("INNERTUBE_CONTEXT");
    if (!apiKey || !context) return;

    inflight = true;
    try {
      const auth = await buildAuthHeader();
      if (!auth) return;

      const headers = {
        "Content-Type": "application/json",
        Authorization: auth,
        "X-Origin": location.origin,
        "X-Goog-AuthUser": String(cfg.get("SESSION_INDEX") ?? "0"),
        "X-Youtube-Client-Name": String(cfg.get("INNERTUBE_CONTEXT_CLIENT_NAME") ?? "1")
      };

      const clientVersion = cfg.get("INNERTUBE_CONTEXT_CLIENT_VERSION");
      if (clientVersion) headers["X-Youtube-Client-Version"] = String(clientVersion);

      const pageId = cfg.get("DELEGATED_SESSION_ID");
      if (pageId) headers["X-Goog-PageId"] = String(pageId);

      const visitorData = cfg.get("VISITOR_DATA");
      if (visitorData) headers["X-Goog-Visitor-Id"] = String(visitorData);

      const response = await fetch(
        `https://www.youtube.com/youtubei/v1/account/account_menu?key=${encodeURIComponent(apiKey)}&prettyPrint=false`,
        {
          method: "POST",
          credentials: "include",
          headers,
          body: JSON.stringify({ context })
        }
      );

      if (!response.ok) return;

      const data = await response.json();
      const name = findAccountName(data);
      if (name) {
        postResult({ loggedIn: true, name });
      }
    } catch {
      // Ignore network/parsing errors; content.js keeps cached or DOM-detected name.
    } finally {
      inflight = false;
    }
  }

  window.addEventListener("message", (event) => {
    if (event.source !== window || event.origin !== location.origin) return;
    if (event.data?.source !== MESSAGE_SOURCE) return;
    if (event.data?.type === "request-account-name") {
      detectAndPost(0);
    }
  });

  detectAndPost(0);
})();
