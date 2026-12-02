Proyecto
Torneo de fútbol universitario (grupo 5, variante B, Programación Web UFPS). Monorepo:

backend/: API en Django + Django REST Framework + django-filter + drf-spectacular. Postgres en Render (SQLite en local).
backend/config/: settings y urls.
backend/torneo/: modelos Equipo, Jugador y Partido, más serializadores, vistas, filtros y permisos.
backend/usuarios/: verificación del token de Google y /api/yo/.
backend/herramientas/verificar.py: verificador del profesor. No se modifica.
frontend/: React + Vite + React Router, publicado en Vercel. Login con Google mediante Firebase Authentication: el frontend obtiene el ID token y la API lo verifica.
colecciones/: colección de Bruno. evidencias/: capturas de la entrega.
Recurso principal: jugadores.
Dominio (variante B)
Equipo: nombre (único), ciudad, creado_por.
Jugador: nombre, numero (1 a 99), posicion (portero, defensa, medio, delantero), equipo (FK, related_name="jugadores"), creado_por.
Partido: local y visitante (FK a Equipo, related_name="partidos_local" y "partidos_visitante"), fecha (fecha y hora), estadio, goles_local y goles_visitante (enteros, nulos hasta que se juegue), estado (programado o jugado; por defecto programado), creado_por.
Validaciones:
número de 1 a 99
número único dentro del mismo equipo (error en el campo numero)
un equipo no juega contra sí mismo (error en el campo visitante)
goles y estado de solo lectura
Acciones:
GET /api/equipos/{id}/partidos/ (local o visitante, con Q)
POST /api/partidos/{id}/registrar-resultado/ (solo el creador; 400 si ya tenía resultado, si falta un valor o si alguno es negativo)
Comandos (Windows, PowerShell)
Backend, primera vez: cd backend, python -m venv .venv, .\.venv\Scripts\Activate.ps1, pip install -r requirements.txt, copy .env.example .env (llenar valores locales), python manage.py migrate.
Backend, cada vez: cd backend, .\.venv\Scripts\Activate.ps1, python manage.py runserver.
Migraciones: python manage.py makemigrations y python manage.py migrate.
Frontend: cd frontend, npm install (primera vez), npm run dev (abre en http://localhost:5173).
Verificador: python backend\herramientas\verificar.py <URL de Render>.
Convenciones
Modelos, campos, URLs y mensajes en español, como en el enunciado.
Errores de validación de la API en español y asociados a su campo ({"numero": ["..."]}), nunca en non_field_errors cuando hay un campo responsable.
Serializadores con fields explícitos, nunca "__all__". Los nombres de objetos relacionados se exponen con source (por ejemplo equipo_nombre).
Lo más simple que cumpla el requisito. No agregar librerías nuevas sin preguntar.
Antes de cambiar archivos, proponer un plan corto y esperar aprobación.
Tocar solo los archivos de la tarea pedida.
El agente no hace commit ni push. Lo hace el integrante, con el mensaje en pasado ("Se agregó...").
Una rama por tarea. Todo entra a main por un PR revisado por otro integrante.
Explicar brevemente lo que se hizo al terminar: el equipo debe poder explicar cada parte.
Diseño del frontend: estilo "pizarra táctica"
La app parece la libreta de un entrenador: ordenada, clara, con los colores de la cancha.

Tipografía: Manrope (500, 700 y 800) desde Google Fonts, con respaldo system-ui, sans-serif. Texto base de 16px. Títulos en 800. Encabezados de tabla y etiquetas pequeñas en mayúsculas, de 12px y con letter-spacing: .08em.
Colores (variables en :root de src/index.css, nunca valores sueltos):
--cesped #3f8a4a (color principal) y --cesped-oscuro #2f6e38 (hover)
--tinta #1d2b22 (texto y botones principales), --tinta-suave #5f7064 (texto secundario)
--fondo #fbfcf8, --superficie #ffffff, --linea #e3e8df
--error #b91c1c
Barra superior: fondo verde sólido --cesped, sin rayas ni degradados. El nombre "Torneo G5" en blanco y en 800. El botón de sesión es blanco con texto verde.
Número de camiseta: un círculo de 28px de fondo --tinta, con el número en blanco y en 800.
Posiciones como etiquetas pequeñas, cada una con su color (fondo / texto):
portero #fde9c8 / #7a4b00
defensa #dbe8fb / #1d4275
medio #e2f2e2 / #21592b
delantero #fbdedb / #8a231a
Estado del partido como etiqueta: programado con los colores de defensa (azul), jugado con los de medio (verde). Cada partido es una franja con un borde izquierdo de 6px en --cesped y sin esquinas redondeadas.
Tablas: encabezado con una línea inferior de 2px en --tinta y filas separadas por una línea de 1px en --linea. En el celular, la tabla se desplaza dentro de su propio contenedor.
Extra opcional: en el detalle del jugador, una cancha pequeña dibujada en SVG que marca la zona de su posición.
Espaciado: 4, 8, 12, 16, 24 y 40 px. Radio de 8px en botones, campos y tarjetas.
CSS plano: src/index.css y un .css por vista, sin librerías de UI.
Requisitos de la guía del profe: cada campo con su <label>, foco visible con el teclado, botones deshabilitados mientras envían, nada de scroll horizontal a 375px de ancho, y estados de carga, vacío, error y sin permiso en toda petición. Si la API tarda, mostrar "El servidor está despertando…" (Render gratis tarda cerca de un minuto).
Nombres del proyecto (usar siempre estos)
Backend: app usuarios con usuarios/token_google.py (clase TokenGoogleAuthentication) y usuarios/views.py (vista MiPerfilView para /api/yo/). En la app torneo: torneo/acceso.py (permiso SoloDuenoPuedeModificar) y el mixin GuardarCreadorMixin en torneo/views.py.
Frontend:
src/servicios/firebase.js (exporta auth y proveedor) y src/servicios/api.js (función llamarApi)
src/sesion/SesionContext.jsx, con el hook useSesion(), que expone usuario, miId, verificandoSesion, iniciarSesion() y cerrarSesion()
src/componentes/RutaPrivada.jsx, BarraSuperior.jsx, EstadoCargando.jsx, EstadoVacio.jsx, EstadoError.jsx y EstadoSinPermiso.jsx
las páginas van en src/vistas/
Seguridad
Autenticación (Firebase)
La API verifica el ID token en una clase de autenticación de DRF (usuarios/token_google.py, clase TokenGoogleAuthentication), antes de los permisos y de cualquier lógica. Usar google.oauth2.id_token.verify_firebase_token de la librería google-auth con audience=FIREBASE_PROJECT_ID: comprueba la firma, la expiración y la audiencia sin necesitar credenciales de Google Cloud. Después, comprobar que el emisor sea https://securetoken.google.com/<FIREBASE_PROJECT_ID> y que sub (el uid) no esté vacío.
No usar firebase-admin ni cuentas de servicio. No pedir ni descargar JSON de credenciales.
Prohibido leer el token sin verificarlo (base64, jwt.decode sin firma, verify=False).
Solo se acepta Authorization: Bearer <token>. Sin header en una escritura: 401. Token mal formado, alterado o vencido: 401, nunca 403 ni 500. La clase define authenticate_header para que DRF responda 401.
Solo se aceptan tokens de inicio con Google (firebase.sign_in_provider == "google.com").
La API no recibe contraseñas ni tiene login propio. El usuario de Django se crea con get_or_create(username=uid) a partir del token ya verificado, con contraseña inutilizable.
El token nunca va en la URL ni en el cuerpo, y nunca se escribe en logs, en la consola, en archivos ni en la colección de Bruno.
Autorización
Permiso global IsAuthenticatedOrReadOnly: leer es público; crear, editar, borrar y la acción POST piden sesión.
creado_por es de solo lectura en todos los serializadores y se asigna en perform_create con request.user. Lo que mande el cliente se ignora.
Editar, borrar y registrar-resultado usan el permiso de objeto SoloDuenoPuedeModificar (obj.creado_por_id == request.user.id). Si no es el creador: 403. Las acciones de detalle obtienen el objeto con self.get_object() para que el permiso se aplique; nunca con Modelo.objects.get(pk=...).
El frontend esconde botones por comodidad, pero la regla la cumple siempre la API.
De creado_por solo se exponen el id y el nombre. El correo solo lo ve el propio usuario en /api/yo/.
Secretos y configuración
Lo que cambia entre local y producción va en variables de entorno: .env local (ignorado por git) y los paneles de Render y Vercel. En el repo solo van los .env.example, con los nombres y sin valores.
Secretos: SECRET_KEY, DATABASE_URL, DJANGO_SUPERUSER_PASSWORD. No son secretos pero van en variables: FIREBASE_PROJECT_ID, CORS_ALLOWED_ORIGINS, VITE_API_URL, VITE_FIREBASE_*.
Nunca escribir una llave, token o contraseña en código, commits, issues, PR ni en el chat con el agente.
Producción
Render: DEBUG=False, ALLOWED_HOSTS limitado a localhost y al host de Render, SESSION_COOKIE_SECURE y CSRF_COOKIE_SECURE activos. Si falta SECRET_KEY en Render, la app no arranca.
CORS con django-cors-headers: CORS_ALLOWED_ORIGINS sale de una variable de entorno (el dominio de Vercel; http://localhost:5173 solo en local). Prohibido CORS_ALLOW_ALL_ORIGINS. CORS_ALLOW_CREDENTIALS = False.
El admin de Django sigue funcionando con usuario y contraseña de Django.
Frontend
El token se obtiene con auth.currentUser.getIdToken() justo antes de cada petición. No se guarda a mano en localStorage, en sessionStorage ni en estado, y no se imprime en consola.
La URL de la API sale de VITE_API_URL. Nada en producción apunta a localhost.
Antes de cada commit
Leer el diff completo buscando: llaves o tokens, .env, DEBUG=True, AllowAny, CORS abierto, tokens decodificados sin verificar, creado_por tomado del cuerpo y archivos que la tarea no debía tocar.
