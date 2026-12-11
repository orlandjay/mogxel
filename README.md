# Mogxel

A free, lightweight pixel art editor that runs in your browser. Inspired by Aseprite, built for making sprites and tiles for 2D games.

No install, no account, no build step. Just open `index.html` in a browser.

## Features

- **Drawing tools:** pencil, eraser, fill bucket, color picker, line, and rectangle
- **Brush size** from 1 to 8 pixels, plus **mirror drawing** for symmetrical sprites
- **Any canvas size** up to 256×256
- **Built-in palette** of 32 retro game colors
- **My colors:** colors you pick are saved automatically with their hex codes
- **Animation frames** with add, duplicate, and delete
- **Onion skin** to see the previous frame while drawing
- **Live animation preview** with adjustable FPS
- **Undo and redo**
- **Import images** (PNG, JPG, GIF, WebP) to edit existing art
- **Export PNG** of the current frame, or a **sprite sheet** of all frames, at 1×, 4×, or 8× size
- **Save and open project files** (`.json`) to back up your work or move it between computers
- **Autosave** in your browser
- Light and dark mode

## Getting started

Open the live site, or download the files and open `index.html` in any modern browser.

1. Set the width (W) and height (H), then click **New canvas**.
2. Pick a tool on the left and a color from the palette or color picker.
3. Draw on the canvas. Right-click erases.
4. Use **File** to export your art or save your project.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| B | Pencil |
| E | Eraser |
| G | Fill |
| I | Color picker |
| L | Line |
| R | Rectangle |
| Ctrl+Z | Undo |
| Ctrl+Y or Ctrl+Shift+Z | Redo |

## Export PNG vs. export sprite sheet

- **Export PNG** saves only the current frame. Use it for static art like tiles and items.
- **Export sprite sheet** saves all frames side by side in one image, which is the format most game engines use for animation. A 4-frame, 32×32 animation becomes one 128×32 image.

## Your data

Your drawing and saved colors are stored in your browser's local storage, so they stay on your device. Clearing browser data will erase them, so use **File → Save project** to keep a backup.

## Hosting on GitHub Pages

1. Upload `index.html`, `style.css`, and `script.js` to a public repository.
2. Go to **Settings → Pages**, choose the `main` branch and `/ (root)`, and save.
3. Your editor will be live at `https://<your-username>.github.io/<repo-name>/`.

## Project structure

```
mogxel/
├── index.html   # page layout and controls
├── style.css    # colors, layout, light and dark mode
├── script.js    # drawing tools, frames, import and export
└── README.md
```

## Built with

Plain HTML, CSS, and JavaScript using the Canvas API. No frameworks or libraries; the fonts (Pixelify Sans and Rubik) load from Google Fonts.
