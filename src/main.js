const { app, BrowserWindow, globalShortcut, ipcMain } = require('electron');
const path = require('path');
const bot = require('./bot/Bot');

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 300,
        height: 120,
        x: 20, // Sol üst köşe
        y: 20,
        transparent: true,
        frame: false,
        alwaysOnTop: true,
        resizable: false,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    mainWindow.loadFile(path.join(__dirname, 'ui', 'index.html'));
    
    // Tam ekran oyunların bile üzerinde kalmasını zorlamak için 'screen-saver' seviyesini kullanıyoruz
    mainWindow.setAlwaysOnTop(true, 'screen-saver');
    
    // Uygulama tıklamaları arka plana iletmesin ama fareyle sürüklenebilsin istiyorsak
    // mainWindow.setIgnoreMouseEvents(true, { forward: true }); // Şimdilik kapalı, UI butonlarına basılabilsin
}

app.whenReady().then(() => {
    createWindow();

    // Bot durum değişikliklerini UI'a gönder
    bot.on('state-change', (stateCode, stateMessage) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('bot-status', { code: stateCode, message: stateMessage });
        }
    });

    // Kısayollar
    globalShortcut.register('F9', () => {
        if (bot.isRunning) {
            bot.stop();
        } else {
            bot.start();
        }
    });

    globalShortcut.register('F10', () => {
        if (mainWindow.isVisible()) {
            mainWindow.hide();
        } else {
            mainWindow.show();
        }
    });

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('will-quit', () => {
    globalShortcut.unregisterAll();
    bot.stop();
});

// UI'dan gelen başlat/durdur komutları
ipcMain.on('toggle-bot', () => {
    if (bot.isRunning) {
        bot.stop();
    } else {
        bot.start();
    }
});
