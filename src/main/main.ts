import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import { Agent } from '../core/Agent';
import { MacOSAdapter } from '../adapters/MacOSAdapter';
import config from '../../config.json';

function createWindow() {
    const win = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
        },
        titleBarStyle: 'hiddenInset',
    });

    win.loadFile(path.join(__dirname, '../renderer/index.html'));

    // Initialize Agent with status callback
    const osAdapter = new MacOSAdapter();
    const jarvis = new Agent(config.agent_name, osAdapter, (status) => {
        if (!win.isDestroyed()) {
            win.webContents.send('status-update', status);
        }
    });

    // Handle user messages from UI
    ipcMain.on('user-message', async (event, text) => {
        const reply = await jarvis.chat(text);
        if (!win.isDestroyed()) {
            win.webContents.send('agent-reply', reply);
        }
    });
}

app.whenReady().then(() => {
    createWindow();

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
