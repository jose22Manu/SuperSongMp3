import { app, BrowserWindow, dialog, ipcMain , screen} from 'electron';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

// Reconstruimos __dirname para ESM modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


// escanear de nuevo las carpetas



// Guardamos la referencia global de la ventana
let mainWindow;

// FUNCIÓN PARA VERIFICAR SI HAY CANCIONES (La reutilizaremos)
function verificarCanciones() {
    const rutaJson = path.join(__dirname, '../../namesSongs.json');

    
    
    if (fs.existsSync(rutaJson)) {
        try {
            const registroCanciones = fs.readFileSync(rutaJson, { encoding: 'utf-8' });
            return registroCanciones && registroCanciones.trim() !== "[]" && registroCanciones.trim() !== "";
        } catch (e) {
            return false;
        }
    }
    return false;
}

// FUNCIÓN PARA ACTUALIZAR LA PANTALLA SEGÚN EL ESTADO ACTUAL del JSON
function actualizarPantalla() {
    if (!mainWindow) return;

    const tieneCanciones = verificarCanciones();

    if (!tieneCanciones) {
        mainWindow.loadFile(path.join(__dirname, '../renderer/inicio.html'))
            .catch(err => console.error("Error al cargar inicio.html:", err));
    } else {
        mainWindow.loadFile(path.join(__dirname, '../renderer/reproductor.html'))
            .catch(err => console.error("Error al cargar reproductor.html:", err));
    }
}

// BUSCAMOS LA CARPETA
export async function BuscarCarpeta() {
    const resultado = await dialog.showOpenDialog({
        properties: ['openDirectory'],
        title: 'Selecciona la carpeta de la música'
    });

    if (resultado.canceled) {
        return null;
    }
    return resultado.filePaths[0]; 
}


// Escuchador IPC para el renderizador
async function seleccionarCarpeta(carpeta) {
      if (!carpeta) return null; // Si cancela el diálogo, salimos de inmediato
    
    if (carpeta) {
        // 1. Escaneamos el disco
        const items = fs.readdirSync(carpeta, { withFileTypes: true, recursive: true });
        
        const nuevasCanciones = items
            .filter(i => i.isFile() && i.name.endsWith('.mp3'))
            .map(i => {
                const rutaCarpetaCont = i.parentPath || carpeta; 
                return {
                    'name': i.name,
                    'rutacompleta': path.join(rutaCarpetaCont, i.name),
                    'carpeta': path.basename(rutaCarpetaCont)
                };
            });

        // 2. Intentamos leer el JSON viejo para comparar
        const rutaJson = path.join(__dirname, '../../namesSongs.json');
        let cancionesViejas = [];
        
        if (fs.existsSync(rutaJson)) {
            try {
                const contenido = fs.readFileSync(rutaJson, 'utf-8');
                cancionesViejas = JSON.parse(contenido);
            } catch (error) {
                cancionesViejas = [];
            }
        }

        // 3. Comparamos para evitar duplicados
        const sonIguales = nuevasCanciones.length === cancionesViejas.length && 
                           nuevasCanciones[0]?.name === cancionesViejas[0]?.name;

        if (sonIguales) {
            return { status: 'duplicated', count: nuevasCanciones.length };
        }
            
        // 4. Guardamos si hay cambios
        fs.writeFileSync(rutaJson, JSON.stringify(nuevasCanciones, null, 2));
        
        // ACCIÓN CLAVE: Como guardamos canciones nuevas con éxito, 
        // cambiamos inmediatamente la pantalla en tiempo real.
        actualizarPantalla();
        
        return { status: 'success', count: nuevasCanciones.length };
    }
    
    return null; 
}


ipcMain.handle('dialog:seleccionarCarpeta' , async () => {

    const carpeta = await BuscarCarpeta();
    const resultado = await seleccionarCarpeta(carpeta);

});


//ESCANEAR DE NUEVO
//-----------------

// Escucha el evento de forma segura
ipcMain.on('Escanear', async (event) => {
    


    // 1. Intentamos re-escanear abriendo el buscador (O la lógica inteligente que prefieras)
    const carpeta = await BuscarCarpeta(); 
    
    // 2. Le pasamos esa carpeta a tu función reutilizable
    const resultado = await seleccionarCarpeta(carpeta);

    
    console.log('Resultado del re-escaneo:', resultado);

    

});
//-----------------

// Escuchador para leer las canciones de forma segura desde el proceso principal
ipcMain.handle('get-songs-data', () => {
    try {
        const rutaJson = path.join(__dirname, '../../namesSongs.json');
        if (fs.existsSync(rutaJson)) {
            const contenido = fs.readFileSync(rutaJson, { encoding: 'utf-8' });
            return JSON.parse(contenido);
        }
    } catch (error) {
        console.error("Error al leer namesSongs.json desde el Main process:", error);
    }
    return []; // Si falla o no existe, devolvemos un array vacío seguro
});


function createWindow () {


     const { width, height } = screen.getPrimaryDisplay().workAreaSize;

    mainWindow = new BrowserWindow({
        width: width ,
        height: height ,
        webPreferences: {
            preload: path.join(__dirname, '../preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    mainWindow.webContents.openDevTools();
    mainWindow.setMenuBarVisibility(false);

    // Carga inicial al arrancar la app
    actualizarPantalla();
}

// Inicializar la aplicación cuando Electron esté listo
app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
