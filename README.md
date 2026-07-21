<div align="center">

# 🎣 NTE Auto Fisher

> **Disclaimer:** I wrote this code in just about 3-4 hours, so there might be some bugs or unpolished areas. However, it perfectly gets the job done for my current needs!

A fully automated, vision-based fishing bot for **Neverness to Everness (NTE)** built with **Node.js** and **Electron**. 
It features a sleek, frameless overlay UI and uses advanced HSV color tracking to perfectly play the fishing minigame.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18.x-green.svg)](https://nodejs.org/)
[![Electron](https://img.shields.io/badge/Electron-31.x-lightblue.svg)](https://www.electronjs.org/)

</div>

<hr>

## 📸 Screenshots

*(Replace the image paths below with actual screenshots of your bot)*

<div align="center">
  <img src="https://via.placeholder.com/600x300?text=Screenshot+1:+In-Game+Overlay" alt="In-Game Overlay" width="600"/>
  <br>
  <em>The sleek, always-on-top transparent UI overlay in action.</em>
</div>

<br>

<div align="center">
  <img src="https://via.placeholder.com/600x300?text=Screenshot+2:+Minigame+Vision+Tracking" alt="Minigame Vision Tracking" width="600"/>
  <br>
  <em>How the bot sees the game: HSV Color filtering tracking the Turqoise bar and Yellow slider.</em>
</div>

---

## ✨ Features

- **👀 Computer Vision Integration:** Uses screen grabbing and strict HSV color matching (detecting exact `Hue: 53.5` for the slider) instead of memory reading, making it completely undetectable.
- **🖥️ Transparent Overlay UI:** A premium, frameless dark-mode widget that floats over your game and displays live states (e.g., *Casting Line*, *Reeling In*, *Caught Fish*).
- **⚙️ State Machine Architecture:** Reliable state management (`IDLE`, `FISHING`, `MINIGAME`, `CLOSING_UI`) to prevent glitches.
- **⌨️ Global Shortcuts:** Control the bot globally without needing to tab out of your game.
- **🛠️ Highly Configurable:** Tweak detection zones, colors, and spam delays via a simple `config.json` file.
- **📸 Auto-Debug Mode:** Continuously saves vision-filtered (X-ray) BMP frames into `debug_images/` so you can visualize exactly what the bot sees.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- The game running in **Windowed** or **Borderless/Windowed Fullscreen** mode (Exclusive Fullscreen might block overlays or screen captures depending on your Windows version).

### Installation

1. Clone this repository:
   ```bash
   git clone https://github.com/yourusername/nte-auto-fisher.git
   cd nte-auto-fisher
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the application:
   ```bash
   npm start
   ```

---

## 🎮 Usage & Controls

Once you start the application, the transparent overlay will appear on the top-left of your screen. 
You can use the following **Global Shortcuts** from inside the game:

- **`F9`** : Start / Stop the fishing bot.
- **`F10`** : Show / Hide the UI overlay.
- **`Ctrl + P`** : Safely kill the application globally. *(Requires setting up the optional global keyboard listener)*

### How it Works
1. Go near a fishing spot in the game.
2. Press **`F9`** to activate the bot.
3. The bot will automatically spam `F` to cast the line.
4. When a fish bites and the minigame appears, the bot reads the screen, matches the exact Turqoise and Yellow pixels, and perfectly controls the `A` and `D` keys to keep the bar centered.
5. Once caught, it rapidly presses `ESC` and clicks the screen to skip the "Fish Caught" popup and restarts the loop.

---

## ⚙️ Configuration (`src/config/config.json`)

You can modify the bot's behavior without touching the code.

```json
{
  "region": {
    "x": 555,
    "y": 72,
    "width": 800,
    "height": 18
  },
  "colors": {
    "green": { ... }, // Turquoise minigame bar boundaries
    "yellow": { ... } // Yellow slider boundaries
  },
  "thresholds": {
    "minGreenPixels": 500, // Prevents false positives from tiny particles
    "minYellowPixels": 50,
    "deadzone": 15         // Tolerance before pressing A/D keys
  }
}
```

---

<div align="center">
  <b>Made with ❤️ by xouyi</b>
</div>
