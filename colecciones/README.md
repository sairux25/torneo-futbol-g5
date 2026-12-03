# Colección de Bruno · Torneo G5

Aquí está la colección `torneo-g5` con las peticiones que usamos para probar la API. Bruno guarda cada petición como un archivo `.bru`, entonces se sube tal cual al repo.

## Cómo abrirla

1. Abrir Bruno, darle a Open Collection y elegir la carpeta `colecciones/torneo-g5`.
2. Arriba a la derecha elegir el entorno `produccion`.
3. El entorno ya trae `base` con la URL de Render y los ids de prueba `equipo_id`, `otro_equipo_id`, `jugador_id` y `partido_id`. Esos ids se cambian a mano según lo que haya en la base.

## Cómo sacar el token

El token sale del login con Google del frontend, la API no tiene login propio.

1. Entrar a la página de Vercel o a `localhost:5173` con Google.
2. Abrir F12, pestaña Red, y recargar.
3. Buscar una petición a la API, por ejemplo `yo`, y en Request Headers copiar lo que va después de `Authorization: Bearer`.
4. En Bruno, en el entorno `produccion`, pegarlo en `token`. Para `token_otro` se hace lo mismo pero con otra cuenta de Google, por ejemplo en una ventana de incógnito.

`token` y `token_otro` están marcadas como secretas, Bruno las guarda solo en el computador y no en los `.bru`, así que no se suben al repo. El token vence en una hora, cuando empiece a dar 401 toca sacarlo otra vez.

Nunca pegar un token en un archivo, en el chat ni en un commit. Antes de cada commit revisar con `git diff` que ningún `.bru` tenga un texto que empiece por `eyJ`.

## Qué hay en cada carpeta

| Carpeta | Peticiones |
|---|---|
| General | `GET /api/`, `GET /api/yo/`, `GET /api/docs/` |
| Equipos | listar, crear, `GET /api/equipos/{id}/partidos/` |
| Jugadores | listar, filtrar buscar y ordenar, detalle, crear, crear con número 150 (400), número repetido (400), editar, borrar |
| Partidos | listar con filtros, crear, crear contra sí mismo (400), registrar resultado, registrarlo otra vez (400), goles negativos (400) |
| Evidencias | POST sin token (401), POST con `token` (201), PATCH con `token_otro` (403) |

Cada petición trae en la pestaña Docs qué respuesta se espera.

## Orden para las evidencias

1. `01 POST sin token` tiene que dar 401.
2. `02 POST con token` tiene que dar 201. Se anota el `id` que devuelve y se pone en `jugador_id`.
3. `03 PATCH con token de otro` usa `token_otro` sobre ese jugador y tiene que dar 403.

Al tomar la captura revisar que no se vea el token completo.
