# Showfinder — buscador de series de TV

Prueba técnica: aplicación web para buscar series de televisión y consultar su ficha, usando [TVMaze](https://www.tvmaze.com/api) como fuente de datos.

- **Backend:** Laravel 13 (PHP 8.5) que expone una API JSON y consume TVMaze.
- **Frontend:** React 19 + TypeScript (Vite), React Router, TanStack Query y Tailwind CSS 4.
- **Infraestructura:** Docker Compose con PHP-FPM, Nginx, Node y MariaDB 11.8.

```
.
├── backend/            API Laravel
├── frontend/           SPA React
└── docker-compose.yml
```

## Puesta en marcha

Requisitos: Docker y Docker Compose.

```bash
docker compose up -d --build
```

La primera vez el contenedor del backend instala las dependencias de Composer, crea el `.env` a partir de `.env.example`, genera la `APP_KEY` y ejecuta las migraciones. Puede tardar un minuto.

| Servicio | URL |
|----------|-----|
| Frontend | http://localhost:5173 |
| API      | http://localhost:8080/api |

Si alguno de los puertos está ocupado se pueden cambiar con `FRONTEND_PORT` y `BACKEND_PORT`:

```bash
FRONTEND_PORT=3001 BACKEND_PORT=8081 docker compose up -d
```

### Tests

```bash
docker compose exec backend php artisan test
docker compose exec frontend npm test
```

Otros comandos útiles del frontend: `npm run typecheck`, `npm run lint` y `npm run format`. En el backend, `vendor/bin/pint` para el estilo de código.

### Sin Docker

```bash
# backend (PHP 8.3+)
cd backend
composer install
cp .env.example .env   # cambiar DB_CONNECTION=sqlite o CACHE_STORE=file si no hay MariaDB
php artisan key:generate
php artisan migrate
php artisan serve --port=8080

# frontend (Node 22+)
cd frontend
npm install
npm run dev
```

## API

### `GET /api/shows?q={texto}`

Busca series por nombre.

```json
{
  "data": [
    {
      "id": 139,
      "name": "Girls",
      "image": "https://static.tvmaze.com/uploads/images/medium_portrait/31/78286.jpg",
      "genres": ["Drama", "Romance"],
      "rating": 6.4,
      "status": "Ended",
      "premiered": "2012-04-15",
      "network": "HBO"
    }
  ]
}
```

### `GET /api/shows/{id}`

Detalle de una serie, con reparto y temporadas.

```json
{
  "data": {
    "id": 1,
    "name": "Under the Dome",
    "type": "Scripted",
    "language": "English",
    "genres": ["Drama", "Science-Fiction", "Thriller"],
    "status": "Ended",
    "runtime": 60,
    "premiered": "2013-06-24",
    "ended": "2015-09-10",
    "rating": 6.6,
    "network": "CBS",
    "country": "United States",
    "schedule": { "time": "22:00", "days": ["Thursday"] },
    "official_site": "http://www.cbs.com/shows/under-the-dome/",
    "imdb_url": "https://www.imdb.com/title/tt1553656/",
    "image": { "medium": "…", "original": "…" },
    "summary": "Under the Dome is the story of a small town…",
    "cast": [{ "id": 1, "name": "Mike Vogel", "character": "Dale \"Barbie\" Barbara", "image": "…" }],
    "seasons": [{ "id": 1, "number": 1, "name": null, "episodes": 13, "premiere_date": "2013-06-24", "end_date": "2013-09-16" }]
  }
}
```

### Errores

Todas las respuestas de error tienen la forma `{ "message": "..." }`.

| Código | Cuándo |
|--------|--------|
| 422 | Falta el parámetro `q` o es demasiado largo (los errores de validación van en `errors`) |
| 404 | La serie no existe en TVMaze, o el id no es numérico |
| 429 | Se ha superado el límite de 60 peticiones por minuto |
| 502 | TVMaze responde con un error o con una respuesta no válida |
| 503 | No se puede conectar con TVMaze (timeout, DNS, conexión rechazada) |

## Decisiones técnicas

### Backend

La estructura sigue el MVC de Laravel, adaptado a una API que no tiene base de datos propia:

- **Controlador** (`ShowController`): no tiene lógica. Recibe la petición validada, llama al servicio y devuelve un resource.
- **Validación** (`SearchShowsRequest`): un FormRequest valida `q` y normaliza los espacios antes de que llegue al controlador.
- **Modelo**: como no hay persistencia, no uso Eloquent. Los datos se representan con objetos inmutables (`App\Data\Show`, `CastMember`, `Season`) construidos a partir de la respuesta de TVMaze. Así el resto de la aplicación no depende del formato de TVMaze, y si mañana cambia solo hay que tocar `fromTvMaze()`.
- **Vista**: API Resources (`ShowSummaryResource` para el listado y `ShowResource` para el detalle). El listado devuelve solo lo que necesitan las cards, y el contrato JSON con el frontend queda explícito y versionable.
- **Integración** (`App\Services\TvMaze\TvMazeClient`): es el único punto que habla con TVMaze. Se registra en el `AppServiceProvider` con su configuración (`config/services.php`), lo que permite cambiarla por entorno y facilita los tests.

**Gestión de errores de comunicación.** El cliente tiene timeout (5 s) y reintenta hasta 2 veces con espera cuando hay fallos de conexión, errores 5xx o un 429 (TVMaze limita a unas 20 peticiones cada 10 segundos). Si aun así falla, lanza `TvMazeUnavailableException`, que se registra en el log con el código de TVMaze y devuelve al cliente un 502/503 con un mensaje genérico, sin detalles internos. Un 404 de TVMaze se convierte en `ShowNotFoundException` y la API responde con 404.

**Relevancia de la búsqueda.** La búsqueda de TVMaze es difusa: tolera erratas y también busca en los títulos alternativos (akas) de cada serie. Pero no entiende palabras a medias, y con la búsqueda en vivo eso hace que devuelva series sin relación (con "the offi" sale *Bake Off: The Professionals*). Por eso `ShowSearch` filtra los resultados con `TitleMatcher`: una serie se queda si cada palabra buscada aparece en su título (se ignoran mayúsculas, acentos y puntuación), como inicio de palabra o con una errata de una letra en palabras completas de 5 o más letras. Si el título no coincide, se consultan sus akas en paralelo (`Http::pool`, cacheados 24 h). Así "juego de tronos" sigue encontrando *Game of Thrones*. Si fallan los akas de una serie, esa serie se descarta, pero la búsqueda no da error. Como consecuencia, una palabra a medio escribir sin coincidencias da "sin resultados" hasta completarla, porque TVMaze no hace búsqueda por prefijo.

**Caché.** Las respuestas de TVMaze se cachean 10 minutos (`TVMAZE_CACHE_TTL`). Reduce la latencia, evita chocar con el rate limit de TVMaze y hace que la búsqueda en vivo del frontend sea barata. Los errores no se cachean.

**MariaDB.** El enunciado indica que no hace falta persistencia, así que no hay tablas de dominio. MariaDB se usa como almacén del caché de Laravel (driver `database`) y para las tablas del framework. Así la caché es compartida y sobrevive a reinicios del contenedor. Si se prefiere no tener base de datos, basta con `CACHE_STORE=file`.

**Seguridad.** La sinopsis de TVMaze viene en HTML. El backend la convierte a texto plano para que el frontend no tenga que usar `dangerouslySetInnerHTML`. CORS solo admite `GET` desde `FRONTEND_URL`, y las rutas tienen rate limiting.

**Tests.** Hay tests de feature de ambos endpoints con `Http::fake()` y fixtures reales de TVMaze (`tests/Fixtures`): búsqueda, filtrado de resultados sin relación, títulos alternativos, resultados vacíos, validación, caché, reintentos, 404, 502 y 503. También hay tests unitarios del mapeo de datos y del `TitleMatcher`. Ninguno hace llamadas reales a la API.

### Frontend

```
src/
├── api/          cliente HTTP (fetch + ApiError) y llamadas a la API
├── hooks/        useShowSearch / useShow (TanStack Query), useDebouncedValue
├── components/
│   ├── layout/   cabecera, pie y Outlet
│   ├── shows/    ShowCard, SearchBar, Poster, Rating, GenreList, ShowGrid
│   └── ui/       iconos, botones, estados de error / vacío
├── pages/        SearchPage, ShowDetailPage, NotFoundPage
├── lib/          formateo de fechas y horarios
└── types/        tipos del contrato de la API
```

**¿Flux?** He decidido no usarlo. En esta aplicación casi todo el estado es *estado de servidor*: resultados de búsqueda y fichas de series. TanStack Query ya resuelve lo que aportaría un store Flux/Redux, y además gestiona caché, deduplicación de peticiones, estados de carga y error, reintentos y cancelación. El único estado de cliente que se comparte es el texto de búsqueda, y vive en la URL (`/?q=dark`). Gracias a eso los resultados se pueden compartir y al volver desde el detalle se recupera la búsqueda sin peticiones nuevas. Un store Flux duplicaría la caché del servidor y añadiría código sin ningún beneficio. Si la aplicación creciera con estado de cliente compartido entre pantallas (favoritos, filtros persistentes, sesión), entonces sí valoraría un store (Redux Toolkit o Zustand).

**Búsqueda.** Busca mientras se escribe, con *debounce* de 350 ms y un mínimo de 2 caracteres. Cada petición lleva un `AbortSignal`, así que las búsquedas obsoletas se cancelan. Mientras llega la nueva respuesta se mantienen visibles los resultados anteriores atenuados, sin parpadeos.

**Estados.** Cubre la carga (skeletons con la forma del contenido), los errores (mensaje de la API y botón de reintento), la ausencia de resultados, la serie inexistente (404) y la ruta desconocida. Los errores 4xx no se reintentan; los 5xx se reintentan una vez.

**Estilos.** Tailwind CSS 4 con los colores de marca definidos como tokens en `@theme` (`index.css`). La interfaz es responsive desde móvil y accesible: HTML semántico, `aria-live` en los resultados, foco visible y textos alternativos.

**Tests.** Vitest y Testing Library, con `fetch` mockeado. Cubren la búsqueda (estado inicial, resultados, vacío, error con reintento y sugerencias), el detalle (ficha completa y 404) y las utilidades de formato.

## Supuestos y limitaciones

- **"Información completa de la serie"**: el enunciado no la define. He incluido los datos generales de la serie, la sinopsis, el horario de emisión, los enlaces externos, las temporadas y el reparto. Para no hacer varias peticiones, se obtienen con el `embed` de TVMaze en una sola llamada.
- **Paginación**: el endpoint de búsqueda de TVMaze devuelve como máximo 10 resultados y no admite paginación, así que no la he implementado.
- **Idioma**: los textos de la interfaz están en inglés, el mismo idioma que los datos de TVMaze (géneros, estados, sinopsis).
- **Docker**: está pensado para desarrollo local, con código montado como volumen y servidor de Vite. Para producción haría imágenes multi-stage con el build estático del frontend servido por Nginx.

## Posibles mejoras

- Tests end-to-end (Playwright) sobre el stack completo.
- Pipeline de CI con lint, tipos y tests de ambos proyectos.
- Redis como store de caché y rate limiting si la aplicación tuviera más tráfico.
- Ficha de episodios por temporada y páginas de actor.
