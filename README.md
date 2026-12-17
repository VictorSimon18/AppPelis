# AppPelis

Nuestra lista compartida de películas y series: qué hemos visto, qué queremos ver, las notas y reseñas de Simón y María, y un pequeño resumen. Los nombres se pueden cambiar en **Ajustes**.

Vite + React + TypeScript, sin backend. Publicada en <https://victorsimon18.github.io/AppPelis/>.

## En local

Necesita Node 22.12 o posterior.

```sh
npm install
npm run dev       # desarrollo: http://localhost:5173/AppPelis/
npm run build     # comprobación de tipos y compilación a dist/
npm test          # tests de la fusión de datos
npm run preview   # sirve dist/: http://localhost:4173/AppPelis/
```

## Despliegue

Cada push a `main` lanza `.github/workflows/deploy.yml`, que compila y publica en GitHub Pages.
La primera vez hay que elegir **Settings → Pages → Source: GitHub Actions**.

## En el iPhone

Abrid la web en Safari → Compartir → **Añadir a pantalla de inicio**.
La app de la pantalla de inicio guarda sus datos aparte de Safari: usad siempre la del icono.
Necesita conexión para abrirse.

## Sincronización entre los dos móviles

Es el mismo sistema que AppGordos. Los datos se cifran en el móvil (AES-256-GCM, clave derivada de la contraseña con PBKDF2) y se guardan en un **Gist secreto** de GitHub.

1. Crea un token **solo con el permiso `gist`**: <https://github.com/settings/tokens/new?scopes=gist&description=AppPelis>. Puede servir el de AppGordos.
2. Primer móvil: **Ajustes → Configurar sincronización**, pega el token y elegid una contraseña (mínimo 8 caracteres). Si se pierde, lo de la nube no se puede descifrar.
3. Segundo móvil: lo mismo, con **el mismo token y la misma contraseña**. Lo que hubiera en él se junta con lo de la nube.

Sincroniza unos segundos después de cada cambio, cada 2 minutos con la app visible y al volver a ella.

La fusión va por partes: datos del título, cada nota y cada reseña. En cada parte gana el cambio más reciente, así que puntuar la misma película cada uno desde su móvil no pisa nada. Los borrados también se propagan. Los relojes de los móviles deben estar en hora.

El token y la contraseña se guardan en el navegador de cada móvil y no van al Gist ni a las copias. Las webs publicadas bajo `victorsimon18.github.io` comparten almacenamiento, así que no publiquéis ahí nada en lo que no confiéis.

## Copia de seguridad

- **Ajustes → Exportar copia** genera un archivo JSON. Guardadlo en Archivos, Drive o similar.
- **Ajustes → Importar copia**:
  - *Combinar*: junta el archivo con lo que hay y recupera los títulos que se hubieran borrado.
  - *Reemplazar todo*: deja exactamente lo del archivo, y ese cambio se sincroniza.

El espacio es limitado (unos 5 MB): los pósters subidos se reducen, pero pegar una URL ocupa mucho menos.

## Cómo está organizado

| Carpeta | Contenido |
| --- | --- |
| `src/types.ts` | Modelo de datos y versión del esquema |
| `src/storage/` | Acceso a datos (interfaz `TitleStore`), validación, migraciones y fusión |
| `src/sync/` | Cifrado y sincronización con el Gist |
| `src/views/`, `src/components/` | Pantallas y piezas de la interfaz |
| `src/hooks/`, `src/lib/` | Rutas, filtros, estadísticas y utilidades |

## Pendiente para más adelante

- **Buscar pósters y datos en TMDB**: necesita una clave que quedaría visible en un sitio estático; por decidir. El campo `poster` ya admite URLs.
