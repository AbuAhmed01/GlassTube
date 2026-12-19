# GlassTube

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
