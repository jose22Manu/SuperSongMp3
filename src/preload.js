// src/preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    BuscarCanciones: () => ipcRenderer.invoke('dialog:seleccionarCarpeta'),
    getSongs: () => ipcRenderer.invoke('get-songs-data'),
    escanearCarpeta: () => ipcRenderer.send('Escanear')
});