# Proyecto
Torneo de fútbol universitario (grupo 5, variante B, Programación Web UFPS). Monorepo:
- `backend/`: API en Django + Django REST Framework + django-filter + drf-spectacular. Postgres en Render (SQLite en local).
  - `backend/config/`: settings y urls.
  - `backend/torneo/`: modelos Equipo, Jugador y Partido, más serializadores, vistas, filtros y permisos.
  - `backend/usuarios/`: verificación del token de Google y `/api/yo/`.
  - `backend/herramientas/verificar.py`: verificador del profesor. No se modifica.
- `frontend/`: React + Vite + React Router, publicado en Vercel. Login con Google mediante Firebase Authentication: el frontend obtiene el ID token y la API lo verifica.
- `colecciones/`: colección de Bruno. `evidencias/`: capturas de la entrega.
- Recurso principal: jugadores.

# Dominio (variante B)
- Equipo: nombre (único), ciudad, creado_por.
- Jugador: nombre, numero (1 a 99), posicion (portero, defensa, medio, delantero), equipo (FK, `related_name="jugadores"`), creado_por.
- Partido: local y visitante (FK a Equipo, `related_name="partidos_local"` y `"partidos_visitante"`), fecha (fecha y hora), estadio, goles_local y goles_visitante (enteros, nulos hasta que se juegue), estado (programado o jugado; por defecto programado), creado_por.

## Validaciones
- Número de 1 a 99.
- Número único dentro del mismo equipo (error en el campo `numero`).
- Un equipo no juega contra sí mismo (error en el campo `visitante`).
- Goles y estado de solo lectura.

## Acciones
- `GET /api/equipos/{id}/partidos/`: partidos como local o visitante, con `Q`.
- `POST /api/partidos/{id}/registrar-resultado/`: solo el creador; 400 si ya tenía resultado, si falta un valor o si alguno es negativo.

# Comandos (Windows, PowerShell)
- Backend, primera vez: `cd backend`, `python -m venv .venv`, `.\.venv\Scripts\Activate.ps1`, `pip install -r requirements.txt`, `copy .env.example .env` (llenar valores locales), `python manage.py migrate`.
- Backend, cada vez: `cd backend`, `.\.venv\Scripts\Activate.ps1`, `python manage.py runserver`.
- Migraciones: `python manage.py makemigrations` y `python manage.py migrate`.
- Frontend: `cd frontend`, `npm install` (primera vez), `npm run dev` (abre en http://localhost:5173).
- Verificador: `python backend\herramientas\verificar.py <URL de Render>`.

# Convenciones
- Modelos, campos, URLs y mensajes en español, como en el enunciado.
- Errores de validación de la API en español y asociados a su campo (`{"numero": ["..."]}`), nunca en `non_field_errors` cuando hay un campo responsable.
- Serializadores con `fields` explícitos, nunca `"__all__"`. Los nombres de objetos relacionados se exponen con `source` (por ejemplo `equipo_nombre`).
- Lo más simple que cumpla el requisito. No agregar librerías nuevas sin preguntar.
- Antes de cambiar archivos, proponer un plan corto y esperar aprobación.
- Tocar solo los archivos de la tarea pedida.
- El agente no hace commit ni push. Lo hace el integrante, con el mensaje en pasado ("Se agregó...").
- Una rama por tarea. Todo entra a main por un PR revisado por otro integrante.
- Explicar brevemente lo que se hizo al terminar: el equipo debe poder explicar cada parte.

# Diseño del frontend: "pizarra táctica"
La app parece la libreta de un entrenador: ordenada, clara, con los colores de la cancha.
- Tipografía: Manrope (500, 700 y 800) desde Google Fonts, con respaldo `system-ui, sans-serif`. Texto base de 16px. Títulos en 800. Encabezados de tabla y etiquetas pequeñas en mayúsculas, de 12px y con `letter-spacing: .08em`.
- Colores (variables en `:root` de `src/index.css`, nunca valores sueltos):
  - `--cesped #3f8a4a` (color principal) y `--cesped-oscuro #2f6e38` (hover)
  - `--tinta #1d2b22` (texto y botones principales), `--tinta-suave #5f7064` (texto secundario)
  - `--fondo #fbfcf8`, `--superficie #ffffff`, `--linea #e3e8df`
  - `--error #b91c1c`
- Barra superior: fondo verde sólido `--cesped`, sin rayas ni degradados. El nombre "Torneo G5" en blanco y en 800. El botón de sesión es blanco con texto verde.
- Número de camiseta: un círculo de 28px de fondo `--tinta`, con el número en blanco y en 800.
- Posiciones como etiquetas pequeñas, cada una con su color (fondo / texto):
  - portero `#fde9c8` / `#7a4b00`
  - defensa `#dbe8fb` / `#1d4275`
  - medio `#e2f2e2` / `#21592b`
  - delantero `#fbdedb` / `#8a231a`
- Estado del partido como etiqueta: programado con los colores de defensa (azul), jugado con los de medio (verde). Cada partido es una franja con un borde izquierdo de 6px en `--cesped` y sin esquinas redondeadas.
- Tablas: encabezado con una línea inferior de 2px en `--tinta` y filas separadas por una línea de 1px en `--linea`. En el celular, la tabla se desplaza dentro de su propio contenedor.
- Extra opcional: en el detalle del jugador, una cancha pequeña dibujada en SVG que marca la zona de su posición.
- Espaciado: 4, 8, 12, 16, 24 y 40 px. Radio de 8px en botones, campos y tarjetas.
- CSS plano: `src/index.css` y un `.css` por vista, sin librerías de UI.
- Requisitos de la guía del profe: cada campo con su `<label>`, foco visible con el teclado, botones deshabilitados mientras envían, nada de scroll horizontal a 375px de ancho, y estados de carga, vacío, error y sin permiso en toda petición. Si la API tarda, mostrar "El servidor está despertando…" (Render gratis tarda cerca de un minuto).

# Nombres del proyecto (usar siempre estos)
- Backend: app `usuarios` con `usuarios/token_google.py` (clase `TokenGoogleAuthentication`) y `usuarios/views.py` (vista `MiPerfilView` para `/api/yo/`). En la app `torneo`: `torneo/acceso.py` (permiso `SoloDuenoPuedeModificar`) y el mixin `GuardarCreadorMixin` en `torneo/views.py`.
- Frontend:
  - `src/servicios/firebase.js` (exporta `auth` y `proveedor`) y `src/servicios/api.js` (función `llamarApi`)
  - `src/sesion/SesionContext.jsx`, con el hook `useSesion()`, que expone `usuario`, `miId`, `verificandoSesion`, `iniciarSesion()` y `cerrarSesion()`
  - `src/componentes/RutaPrivada.jsx`, `BarraSuperior.jsx`, `EstadoCargando.jsx`, `EstadoVacio.jsx`, `EstadoError.jsx` y `EstadoSinPermiso.jsx`
  - las páginas van en `src/vistas/`

# Seguridad
La seguridad real está en la API. El frontend esconde botones para que la app sea cómoda de usar, pero eso no protege nada: desde Bruno se puede llamar cualquier endpoint igual.

## 1. ¿Quién eres? (autenticación → 401)
- Solo aceptamos `Authorization: Bearer <ID token>`. El token nunca va en la URL ni en el cuerpo, y nunca se escribe en logs, en la consola, en archivos ni en la colección de Bruno.
- El token se verifica en `TokenGoogleAuthentication` (`usuarios/token_google.py`), antes de los permisos y de cualquier lógica, con `google.oauth2.id_token.verify_firebase_token` y `audience=FIREBASE_PROJECT_ID`. Esa función revisa la firma, el vencimiento y la audiencia.
- Después revisamos tres cosas más: que el emisor sea `https://securetoken.google.com/<FIREBASE_PROJECT_ID>`, que `sub` (el uid) no esté vacío y que `firebase.sign_in_provider` sea `"google.com"`.
- No necesitamos secretos de Google porque el ID token tiene una firma digital RS256: Google firma con su clave privada y nosotros verificamos con la pública. Por eso no usamos `firebase-admin`, cuentas de servicio ni archivos JSON de credenciales.
- Nunca leemos el token sin verificarlo (base64, `jwt.decode` sin firma, `verify=False`). Base64 no es cifrado: cualquiera puede leer el contenido y armar uno falso.
- Sin token en una escritura, o con un token mal formado, alterado o vencido: 401, nunca 403 ni 500. La clase define `authenticate_header` para que DRF pueda responder 401.
- La API no tiene login propio ni recibe contraseñas. El usuario de Django se crea con `get_or_create(username=uid)` a partir del token ya verificado, con contraseña inutilizable. Nunca confiamos en un correo o un uid que mande React, porque cualquiera los puede inventar.

## 2. ¿Puedes hacer esto? (autorización → 403)
- Permiso global `IsAuthenticatedOrReadOnly`: leer es público; crear, editar, borrar y la acción POST piden sesión.
- `creado_por` es de solo lectura en todos los serializadores y se asigna en `perform_create` con `request.user`. Si el cliente lo manda, se ignora.
- Editar, borrar y `registrar-resultado` usan el permiso de objeto `SoloDuenoPuedeModificar` (`obj.creado_por_id == request.user.id`). Si no es el creador: 403.
- Las acciones de detalle buscan el objeto con `self.get_object()`, nunca con `Modelo.objects.get(pk=...)`. El permiso de objeto solo se ejecuta dentro de `get_object()`.
- De `creado_por` solo mostramos el id y el nombre. El correo solo lo ve el propio usuario en `/api/yo/`.

## 3. Secretos
- Regla práctica: si el frontend lo necesita, no es secreto; si es secreto, el frontend no lo tiene.
- Secretos, solo en el backend: `SECRET_KEY`, `DATABASE_URL`, `DJANGO_SUPERUSER_PASSWORD`.
- No son secretos, pero cambian entre local y producción y por eso van en variables: `FIREBASE_PROJECT_ID`, `CORS_ALLOWED_ORIGINS`, `VITE_API_URL`, `VITE_FIREBASE_*`. La apiKey de Firebase web no es secreta: solo identifica el proyecto.
- Los valores van en el `.env` local (ignorado por git) y en los paneles de Render y Vercel. En el repo solo van los `.env.example`, con los nombres de las variables y sin valores. Lo que se sube una vez a GitHub queda en el historial aunque después se borre.
- Nunca escribimos una llave, token o contraseña en código, commits, issues, PR ni en el chat con el agente.

## 4. Producción
- Render: `DEBUG=False` (con `True`, cualquiera vería el código y los settings cuando ocurre un error), `ALLOWED_HOSTS` limitado a localhost y al host de Render, `SESSION_COOKIE_SECURE` y `CSRF_COOKIE_SECURE` activos. Si falta `SECRET_KEY` en Render, la app no arranca.
- CORS con `django-cors-headers`: `CORS_ALLOWED_ORIGINS` sale de una variable de entorno (el dominio de Vercel; `http://localhost:5173` solo en local). Prohibido `CORS_ALLOW_ALL_ORIGINS`. `CORS_ALLOW_CREDENTIALS = False`. CORS lo aplica el navegador, así que no reemplaza los permisos.
- El admin de Django sigue funcionando con usuario y contraseña de Django.

## 5. Frontend
- El token se pide con `auth.currentUser.getIdToken()` justo antes de cada petición. No lo guardamos a mano en localStorage, en sessionStorage ni en estado (un script inyectado por XSS lo podría leer), y no lo imprimimos en consola.
- La URL de la API sale de `VITE_API_URL`. Nada en producción apunta a localhost.

## 6. Antes de cada commit
- Leer el diff completo buscando: llaves o tokens, `.env`, `DEBUG=True`, `AllowAny`, CORS abierto, tokens decodificados sin verificar, `creado_por` tomado del cuerpo y archivos que la tarea no debía tocar.