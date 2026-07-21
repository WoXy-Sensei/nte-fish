const fs = require('fs');
const path = require('path');

class ConfigManager {
    constructor() {
        this.configPath = path.join(__dirname, 'config.json');
        this.config = this.loadConfig();
    }

    loadConfig() {
        try {
            const data = fs.readFileSync(this.configPath, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error("Failed to read config file, using default settings.", error);
            return {};
        }
    }

    getConfig() {
        return this.config;
    }
}

module.exports = new ConfigManager();
