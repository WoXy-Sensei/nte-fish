const { ipcRenderer } = require('electron');

const statusIndicator = document.getElementById('status-indicator');
const statusText = document.getElementById('status-text');
const toggleBtn = document.getElementById('toggle-btn');

let isRunning = false;

// Butona tıklanınca main process'e haber ver
toggleBtn.addEventListener('click', () => {
    ipcRenderer.send('toggle-bot');
});

// Main process'ten gelen durum güncellemeleri
ipcRenderer.on('bot-status', (event, data) => {
    const { code, message } = data;
    
    statusText.innerText = message;
    
    // Sınıfları temizle
    statusIndicator.className = 'indicator';
    
    if (code === 'STOPPED') {
        isRunning = false;
        toggleBtn.innerText = 'START (F9)';
        toggleBtn.classList.remove('active');
        statusIndicator.classList.add('stopped');
    } else {
        if (!isRunning) {
            isRunning = true;
            toggleBtn.innerText = 'STOP (F9)';
            toggleBtn.classList.add('active');
        }
        
        switch(code) {
            case 'IDLE':
                statusIndicator.classList.add('idle');
                break;
            case 'FISHING':
                statusIndicator.classList.add('fishing');
                break;
            case 'MINIGAME':
                statusIndicator.classList.add('minigame');
                break;
            case 'CLOSING_UI':
                statusIndicator.classList.add('closing');
                break;
        }
    }
});
