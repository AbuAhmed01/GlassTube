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
GlassTube is a lightweight Chrome/Chromium browser extension that gives YouTube a cleaner glassmorphism-inspired interface.

It applies a blurred wallpaper, translucent navigation and video panels, polished search controls, subtle entrance animations, and a personalized greeting to YouTube's home page.

## Features

- Blurred wallpaper-style background
- Glassy navigation sidebar and top bar
- Frosted video cards and search controls
- Personalized greeting with the current date
- Automatic home-page detection for YouTube's single-page navigation
- Removed YouTube Shorts sections
- Reduced-motion support for users who prefer fewer animations

## Installation

1. Download or clone this repository:

   ```bash
   git clone https://github.com/AbuAhmed01/GlassTube.git
   ```

2. Open `chrome://extensions/` in Chrome or `edge://extensions/` in Microsoft Edge.
3. Enable **Developer mode**.
4. Select **Load unpacked**.
5. Choose the `GlassTube` project folder.

Visit [YouTube](https://www.youtube.com/) to use the extension.

## Customization

### Change the greeting name

Open `content.js` and update the `USER_NAME` value:

```js
const USER_NAME = "Farhan";
```

Replace `Farhan` with your preferred name.

### Change the wallpaper

Replace `peaks.jpg` with another image of the same name, or update the resource in `manifest.json` and the image variable in `content.js`.

The wallpaper is loaded locally through Chrome's extension API. It does not use a remote image service.

## How It Works

- `manifest.json` registers GlassTube as a Manifest V3 content script for `https://www.youtube.com/*`.
- `content.js` detects YouTube navigation and inserts the personalized hero on the home page only.
- `style.css` removes selected solid backgrounds and applies the glass, wallpaper, card, and animation styles.
- `peaks.jpg` provides the bundled background wallpaper.

## Privacy

GlassTube runs locally in the browser. It does not collect analytics, track viewing activity, or send personal data to an external service.

## Compatibility

GlassTube is built for Chromium-based browsers that support Manifest V3 and YouTube content-script customization, including Chrome and Microsoft Edge.

YouTube may change its page structure at any time, so selectors in `content.js` or `style.css` may occasionally need updating.

## Development

After editing the source files:

1. Open the browser's extensions page.
2. Find GlassTube.
3. Select **Reload**.
4. Refresh YouTube.

No build step or package installation is required.

## Project Structure

```text
GlassTube/
├── manifest.json  # Extension metadata and content-script configuration
├── content.js     # YouTube navigation handling and home-page greeting
├── style.css      # Wallpaper, glass UI, and animation styles
├── peaks.jpg      # Bundled background wallpaper
└── README.md
```
