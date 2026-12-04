# Torneo de fútbol · Grupo 5

Proyecto final de Programación Web. Es una app para manejar un torneo de fútbol con equipos, jugadores y partidos. La API está hecha con Django REST Framework y la página con React, y el login es con Google usando Firebase, o sea que la API no guarda contraseñas, solo revisa el token que manda Google.

Cualquiera puede ver los equipos, los jugadores y los partidos sin entrar. Para crear algo toca iniciar sesión con Google, y lo que uno crea solo lo puede editar o borrar uno mismo.

## URLs públicas

| Qué | URL |
|---|---|
| Página en Vercel | https://torneo-futbol-g5.vercel.app/ |
| API en Render | https://torneo-futbol-g5-api.onrender.com/api/ |
| Swagger | https://torneo-futbol-g5-api.onrender.com/api/docs/ |

Render en el plan gratis se duerme después de un rato sin uso, entonces la primera petición puede tardar casi un minuto. La página muestra un aviso de que el servidor está despertando, es normal, se espera y ya.

## Integrantes

| Nombre | Código |
|---|---|
| Sara Jaimes Castañeda | 1152502 |
| Maria Fernanda Becerra Coronel | 1152509 |
| Juan Camilo Durán Bohórquez | 1152532 |

## Cómo está organizado

| Carpeta | Qué hay |
|---|---|
| `backend/` | La API en Django, con la app `torneo` para equipos, jugadores y partidos, y la app `usuarios` para el token de Google y `/api/yo/` |
| `frontend/` | La página en React con Vite |
| `colecciones/` | La colección de Bruno con las peticiones de prueba |
| `evidencias/` | Las capturas de la entrega |
| `DECISIONES.md` | Por qué hicimos las cosas así, sobre todo la parte de seguridad |

## Cómo correrlo en Windows

Esto lo probamos con Git Bash. Se necesita Python 3.13, Node 20.19 o más y Git. Cada parte tiene su propio `.env` que se saca copiando el `.env.example`, los valores de Firebase se los pide uno al equipo por privado y nunca se suben al repo, el `.gitignore` ya ignora los `.env`.

### Backend

```bash
cd backend
python -m venv .venv
source .venv/Scripts/activate
python -m pip install -r requirements.txt
cp .env.example .env
```

En `backend/.env` se llena `DEBUG=True`, `FIREBASE_PROJECT_ID` con el id del proyecto de Firebase y `CORS_ALLOWED_ORIGINS=http://localhost:5173`. `SECRET_KEY` se puede dejar vacía. La línea `DATABASE_URL=` hay que borrarla o comentarla con `#`, sin ella Django usa SQLite. Si se deja vacía Django no encuentra la base y sale un error de `backends.dummy`, nos pasó. Después

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

La API queda en http://127.0.0.1:8000/api/ y el admin en http://127.0.0.1:8000/admin/.

En algunos Windows el Smart App Control bloquea el `pip.exe` del venv, por eso usamos `python -m pip` en vez de `pip` solo. Si `FIREBASE_PROJECT_ID` queda vacío todas las peticiones con token dan 401, nos pasó, tiene que ser el mismo valor de `VITE_FIREBASE_PROJECT_ID` del frontend.

### Frontend

En otra terminal, con el backend prendido

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

En `frontend/.env` se pone `VITE_API_URL=http://127.0.0.1:8000` sin `/` al final y los cuatro `VITE_FIREBASE_*` con la configuración web de Firebase. La página queda en http://localhost:5173/. Si se quiere usar la API de Render en vez de la local se cambia `VITE_API_URL` por la URL de Render sin `/api/`.

`npm install` y `npm run dev` se corren dentro de `frontend`, si se corren en la raíz sale un error ENOENT porque ahí no hay `package.json`.

## Endpoints

Todas las listas vienen paginadas de a 10 con `count`, `next`, `previous` y `results`.

| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/api/` | Raíz con los recursos |
| GET | `/api/yo/` | Datos del usuario del token, `id`, `nombre` y `correo` |
| GET | `/api/docs/` | Swagger |
| GET, POST | `/api/equipos/` | Listar y crear equipos, con `?search=` por nombre o ciudad y `?ordering=nombre` o `ciudad` |
| GET, PUT, PATCH, DELETE | `/api/equipos/{id}/` | Detalle, editar y borrar un equipo |
| GET | `/api/equipos/{id}/partidos/` | Partidos donde el equipo juega de local o visitante, por fecha |
| GET, POST | `/api/jugadores/` | Listar y crear jugadores, con `?equipo=`, `?posicion=`, `?search=` por nombre y `?ordering=numero` o `nombre` |
| GET, PUT, PATCH, DELETE | `/api/jugadores/{id}/` | Detalle, editar y borrar un jugador |
| GET, POST | `/api/partidos/` | Listar y crear partidos, con `?estado=`, `?local=`, `?visitante=`, `?fecha__date__gte=`, `?fecha__date__lte=` y `?ordering=fecha` |
| GET, PUT, PATCH, DELETE | `/api/partidos/{id}/` | Detalle, editar y borrar un partido |
| POST | `/api/partidos/{id}/registrar-resultado/` | Guarda `goles_local` y `goles_visitante` y pasa el partido a jugado, solo una vez |

Reglas que revisa la API y que dan 400 si se rompen. El número de camiseta va de 1 a 99 y no se repite dentro del mismo equipo, un equipo no puede jugar contra sí mismo, los goles van de 0 a 99, el nombre de un equipo no se repite y un partido que ya tiene resultado no se puede volver a registrar.

## Quién puede hacer qué

El token va en el encabezado `Authorization: Bearer <token>` y lo pone solo la página después del login con Google. `creado_por` lo saca la API del token, lo que mande el cliente en ese campo se ignora.

| Acción | Sin token | Con token, registro propio | Con token, registro de otro |
|---|---|---|---|
| Ver listas y detalles | 200 | 200 | 200 |
| Crear equipo, jugador o partido | 401 | 201 | 201 |
| Editar con PUT o PATCH | 401 | 200 | 403 |
| Borrar | 401 | 204 | 403 |
| Registrar resultado de un partido | 401 | 200 | 403 |
| Ver `/api/yo/` | 401 | 200 | no aplica |

Si el token es inválido o ya venció da 401 aunque sea un GET. En la página los botones de editar y borrar solo salen en lo que uno creó, pero eso es solo para que se vea bien, el que de verdad bloquea es la API.

## Colección de Bruno

La colección está en `colecciones/torneo-g5` y el paso a paso completo está en [colecciones/README.md](colecciones/README.md). En corto

1. En Bruno se le da a Open Collection y se elige la carpeta `colecciones/torneo-g5`.
2. Se elige el entorno `produccion`, que ya trae la URL de Render y unos ids de prueba.
3. Se entra a la página con Google, en F12 pestaña Red se busca la petición a `yo` y se copia lo que va después de `Bearer`. Eso se pega en la variable `token`, y para `token_otro` lo mismo con otra cuenta de Google.
4. La carpeta Evidencias tiene el orden para probar el 401, el 201 y el 403.

`token` y `token_otro` son variables secretas de Bruno, se quedan en el computador y no en los `.bru`, así que no se suben. El token dura una hora, cuando empiece a dar 401 se saca otro.

## Seguridad

No hay secretos en el repo. `SECRET_KEY`, `DATABASE_URL` y la contraseña del admin viven solo en Render, la configuración de Firebase está en Vercel y en los `.env` locales, y los tokens solo en Bruno. La tabla completa de qué es secreto y dónde está, y por qué CORS no reemplaza los permisos, está en [DECISIONES.md](DECISIONES.md).
