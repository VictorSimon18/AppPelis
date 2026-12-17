# AppPelis

Nuestra lista compartida de películas y series: qué hemos visto, qué queremos ver, las notas y reseñas de Simón y María, y un pequeño resumen.

Vite + React + TypeScript, sin backend. Publicada en <https://victorsimon18.github.io/AppPelis/>.

## En local

Necesita Node 22.12 o posterior.

```sh
npm install
npm run dev       # desarrollo: http://localhost:5173/AppPelis/
npm run build     # comprobación de tipos y compilación a dist/
npm run preview   # sirve dist/: http://localhost:4173/AppPelis/
```

## Despliegue

Cada push a `main` lanza `.github/workflows/deploy.yml`, que compila y publica en GitHub Pages.
La primera vez hay que elegir **Settings → Pages → Source: GitHub Actions**.

## En el iPhone

Abrid la web en Safari → Compartir → **Añadir a pantalla de inicio**.
La app de la pantalla de inicio guarda sus datos aparte de Safari: usad siempre la del icono.
Necesita conexión para abrirse.

## Copia de seguridad

Los datos viven solo en el navegador de cada móvil (`localStorage`, clave `apppelis:data`).

- **Copia → Exportar copia** genera un archivo JSON. Guardadlo en Archivos, Drive o similar.
- **Copia → Elegir archivo** lo importa:
  - *Combinar*: une por título; manda la edición más reciente y conserva las notas y reseñas que solo estén en uno de los lados. No propaga borrados.
  - *Reemplazar todo*: deja exactamente lo que hay en el archivo.

Combinar sirve para juntar a mano lo de los dos móviles mientras no haya sincronización.

El espacio es limitado (unos 5 MB): los pósters subidos se reducen, pero pegar una URL ocupa mucho menos.

## Cómo está organizado

| Carpeta | Contenido |
| --- | --- |
| `src/types.ts` | Modelo de datos y versión del esquema |
| `src/storage/` | Acceso a datos (interfaz `TitleStore`), validación, migraciones y combinación |
| `src/views/`, `src/components/` | Pantallas y piezas de la interfaz |
| `src/hooks/`, `src/lib/` | Rutas, filtros, estadísticas y utilidades |

## Pendiente para más adelante

- **Sincronizar los dos móviles** (Firebase, Supabase…): implementar `TitleStore` y cambiar la exportación en `src/storage/index.ts`. `subscribe` ya permite avisar de cambios remotos. Habrá que decidir cómo propagar borrados y proteger el acceso.
- **Buscar pósters y datos en TMDB**: necesita una clave que quedaría visible en un sitio estático; por decidir. El campo `poster` ya admite URLs.
