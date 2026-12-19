# GlassTube

A browser extension that gives YouTube a frosted glass theme, hides Shorts, greets you by your own YouTube account name, and adds a clean Video Link popup on watch pages.

## Features

- **Frosted glass UI:** Blurred wallpaper background (`peaks.jpg`) with translucent glass panels, search bar, and video cards.
- **Automatic YouTube greeting:** Detects your signed-in YouTube account name directly inside YouTube and stores it locally in your browser (`chrome.storage.local`). If you are signed out, it shows a clean greeting without a name.
- **Video link popup (watch pages):** Displays a compact glass card in the bottom-right corner whenever you open a YouTube video (`/watch?v=...`) with:
  - A clean link with tracking parameters stripped (`https://www.youtube.com/watch?v=<id>`)
  - **Copy link** to copy the clean URL in one click
  - **Copy at time** to copy the URL with the current playback timestamp (`&t=<seconds>s`)
  - **Skip** (or **×**) to dismiss the card for the current video
- **Toolbar settings popup:** Click the GlassTube icon to refresh your detected name, toggle **Use first name only**, toggle **Show video link popup**, or set a custom greeting name.
- **Shorts hidden:** Removes Shorts shelves and Shorts navigation links.
- **Smooth animations:** Staggered entrance animations that respect `prefers-reduced-motion`.

## How to Install & Use

1. Open your Chromium-based browser (Chrome, Edge, Brave, etc.).
2. Go to the extensions page (`chrome://extensions`, `edge://extensions`, or `brave://extensions`).
3. Turn on **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the `GlassTube` folder.
5. Open `https://www.youtube.com` while signed in — your greeting name will appear automatically on the Home page.
6. Play any video to use the **Video link** popup in the bottom-right corner.
7. *(Optional)* Click the **GlassTube** toolbar icon to:
   - Refresh your detected YouTube name
   - Switch between first name only and full name
   - Enter a custom greeting name (or reset back to your YouTube name)
   - Turn the watch-page **Video link** popup on or off

> **After updating files:** Click the **Reload** icon on the GlassTube card in `chrome://extensions` and refresh your YouTube tab.

## Permissions & Privacy

- Only requests `storage` permission to save your settings and cached display name locally in your browser.
- Does not send your data to any external servers.
