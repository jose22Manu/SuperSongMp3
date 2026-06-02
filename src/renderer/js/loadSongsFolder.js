import fs from 'fs'
import { BuscarCarpeta } from '../../main/main'


// export async function BuscarCanciones () {

//     const carpetaSeleccionada = await BuscarCarpeta();

//     if(carpetaSeleccionada){
     
//             // BUSCO EN EL DIRECTORIO
//             const songsItems = fs.readdirSync(carpetaSeleccionada, {
//                 withFileTypes : true
//             })


//             // FILTRO NOMBRES CON EXTENSION MP3
//             const nombresCanciones = songsItems
//             .filter(item => item.isFile() && item.name.endsWith('.mp3'))
//             .map(item => item.name)

            
//             // LO GUARDO EN UN JSON
//             fs.writeFile('../../namesSongs.json' , JSON.stringify(nombresCanciones , null , 2))


//             // IMPRIMO CANCIONES GUARDADAS
//             console.log(`canciones Guardadas ${nombresCanciones.length}`)


//     }else{
//         console.log('el usuario no selecciono la carpeta')
//     }


// }
