const { screen, keyboard, Key, Region, mouse, Point, Button } = require("@nut-tree-fork/nut-js");
const { getCenterX, saveHighlightedBMP, saveImageAsBMP } = require("./vision");
const configManager = require("../config/ConfigManager");
const EventEmitter = require('events');
const path = require('path');
const fs = require('fs');

// Delay helper
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

class Bot extends EventEmitter {
    constructor() {
        super();
        this.isRunning = false;
        this.wasMinigameActive = false;

        // Nut.js configuration
        keyboard.config.autoDelayMs = 1;
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.emit('state-change', 'IDLE', 'System Active');
        this.runLoop();
    }

    stop() {
        if (!this.isRunning) return;
        this.isRunning = false;
        this.emit('state-change', 'STOPPED', 'System Halted');
        this.releaseKeys();
    }

    async releaseKeys() {
        try {
            await keyboard.releaseKey(Key.A);
            await keyboard.releaseKey(Key.D);
        } catch (e) { }
    }

    async runLoop() {
        while (this.isRunning) {
            const config = configManager.getConfig();
            const { x, y, width, height } = config.region;
            const MINIGAME_MONITOR = new Region(x, y, width, height);
            const { green, yellow } = config.colors;

            try {
                const frame = await screen.grabRegion(MINIGAME_MONITOR);

                try {
                    const debugDir = path.join(process.cwd(), 'debug_images');
                    if (!fs.existsSync(debugDir)) {
                        fs.mkdirSync(debugDir);
                    }
                    saveImageAsBMP(frame, path.join(debugDir, "debug_minigame_orjinal.bmp"));
                    saveHighlightedBMP(frame, path.join(debugDir, "debug_minigame_maske.bmp"), green.lower, green.upper, yellow.lower, yellow.upper);
                    // Ignore if file is locked
                } catch (e) {
                }

                const greenX = await getCenterX(frame, green.lower, green.upper, "YEŞİL", config.thresholds.minGreenPixels);
                const yellowX = await getCenterX(frame, yellow.lower, yellow.upper, "SARI", config.thresholds.minYellowPixels);

                if (greenX !== null) {
                    this.wasMinigameActive = true;
                    this.emit('state-change', 'MINIGAME', 'Reeling In...');

                    if (yellowX !== null) {
                        const diff = greenX - yellowX;
                        const deadzone = config.thresholds.deadzone;

                        if (diff > deadzone) {
                            await keyboard.releaseKey(Key.A);
                            await keyboard.pressKey(Key.D);
                        } else if (diff < -deadzone) {
                            await keyboard.releaseKey(Key.D);
                            await keyboard.pressKey(Key.A);
                        } else {
                            await this.releaseKeys();
                        }
                    } else {
                        await this.releaseKeys();
                    }
                    await delay(config.delays.scanIntervalMs);
                } else {
                    await this.releaseKeys();

                    if (this.wasMinigameActive) {
                        this.emit('state-change', 'CLOSING_UI', 'Caught Fish!');

                        try {
                            await keyboard.type(Key.Escape);
                            await delay(100);
                            await keyboard.type(Key.Escape);
                        } catch (e) { }

                        for (let i = 0; i < 15; i++) {
                            if (!this.isRunning) break;
                            try {
                                const w = await screen.width();
                                const h = await screen.height();
                                const randomY = Math.floor(h * 0.2) + Math.floor(Math.random() * (h * 0.6));
                                let randomX = Math.random() > 0.5 ? 50 + Math.floor(Math.random() * 150) : w - 200 + Math.floor(Math.random() * 150);

                                await mouse.setPosition(new Point(randomX, randomY));
                                await mouse.click(Button.LEFT);
                            } catch (e) { }
                            await delay(300);
                        }
                        this.wasMinigameActive = false;
                    }

                    if (this.isRunning) {
                        this.emit('state-change', 'FISHING', 'Casting Line...');
                        await keyboard.type(Key.F);
                        await delay(config.delays.fSpamIntervalMs);
                    }
                }
            } catch (err) {
                console.error("Bot Loop Error:", err);
                await delay(1000);
            }
        }
        await this.releaseKeys();
    }
}

module.exports = new Bot();
