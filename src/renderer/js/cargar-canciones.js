// src/renderer/js/cargar-canciones.js

const songsCointainer = document.getElementById('Song_list_id');
// Nota: Si tienes un contenedor específico para las carpetas en tu HTML, cámbialo aquí.
const foldersContainer = document.querySelector('.carpetasReproduccion') || songsCointainer; 

const audio = new Audio();
let currentSong = null;

// FUNCIÓN PARA RENDERIZAR LAS CARPETAS EN EL HTML
function CargarCarpetas(ListaCarpetas) {
    // Limpiamos el contenedor por si acaso se vuelve a escanear
    foldersContainer.innerHTML = ''; 

    ListaCarpetas.forEach(e => {
        let div = document.createElement('div');
        let name = document.createElement('p');
        
        div.classList.add('folder-item'); // Por si quieres darle estilos en CSS
        name.textContent = e;
        
        div.appendChild(name);
        foldersContainer.appendChild(div); // ¡Imprescindible para que se vea en pantalla!
    });
}

// MANIPULACIÓN DEL BOTÓN DE ESCANEAR
function escanearCarpeta() {
    const Escanear = document.getElementById('scanSongs');

    if (Escanear) {
        Escanear.addEventListener('click', () => {
            console.log('Botón scanSongs presionado');
            window.electronAPI.escanearCarpeta(); 
        });
    }
}

escanearCarpeta();

// NORMALIZA LAS RUTAS PARA EVITAR CONFLICTOS DE REPRODUCCIÓN
function normalizarRuta(ruta) {
    if (!ruta) return '';
    return ruta.replace(/\\/g, '/').toLowerCase();
}

// RENDERIZAR TODO AL CARGAR LA PÁGINA
async function renderizarInterfaz() {
    // 1. Obtenemos las canciones de forma segura (el Main lee el JSON por nosotros)
    const songs = window.electronAPI ? await window.electronAPI.getSongs() : [];

    if (!songs || songs.length === 0) {
        console.warn("No se encontraron canciones o la lista está vacía.");
        return;
    }

    // 2. Extraemos y renderizamos los nombres de las carpetas únicas
    const carpetasNombres = [...new Set(songs.map(song => song.carpeta))];
    CargarCarpetas(carpetasNombres);

    // Limpiamos el contenedor de canciones antes de renderizar
    songsCointainer.innerHTML = '';

    // 3. Renderizamos la lista de canciones
    songs.forEach((song) => {
        let div = document.createElement('div');
        let p = document.createElement('p');
        let button = document.createElement('button');

        button.innerHTML = '<i class="fa-solid fa-play" style="color: rgb(255, 255, 255);"></i>';
        button.classList.add('btn');
        
        const nombreEntero = song.name;
        const NombreSinExtension = nombreEntero.replace('.mp3', '');

        p.textContent = NombreSinExtension;
        div.appendChild(p);
        div.appendChild(button);
        div.classList.add('songdata'); 

        // EVENTO PARA CONTROLAR EL REPRODUCTOR
        button.addEventListener('click', async () => {
            // Resetear todos los botones visualmente antes de actuar
            document.querySelectorAll('.btn').forEach(b => {
                b.innerHTML = '<i class="fa-solid fa-play" style="color:#fff;"></i>';
            });

            // Si es una canción nueva → cargar y reproducir
            if (currentSong !== song.rutacompleta) {
                currentSong = song.rutacompleta;
                
                // NOTA: Si te salta el error 'Not allowed to load local resource',
                // lo solucionaremos convirtiendo esta ruta a un protocolo seguro.
                audio.src = song.rutacompleta; 

                await audio.play();
                button.innerHTML = '<i class="fa-solid fa-pause" style="color:#fff;"></i>';
                return;
            }

            // Si es la misma canción → Alternar Play / Pause
            if (audio.paused) {
                await audio.play();
                button.innerHTML = '<i class="fa-solid fa-pause" style="color:#fff;"></i>';
            } else {
                audio.pause();
                button.innerHTML = '<i class="fa-solid fa-play" style="color:#fff;"></i>';
            }
        });

        songsCointainer.appendChild(div);
    });
}

// Arrancamos el proceso principal de renderizado
renderizarInterfaz();