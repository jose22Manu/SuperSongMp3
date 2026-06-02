// callfunctions.js
const btnFolder = document.getElementById('FolderUpload');

btnFolder.addEventListener('click', async (e) => {
    e.preventDefault();

     // Asegúrate de que no falte la palabra "window." delante
    const canciones = await window.electronAPI.BuscarCanciones(); 
   
});