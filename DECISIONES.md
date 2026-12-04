# Decisiones · Torneo de fútbol G5
Equipo: Sara Jaimes Castañeda, Maria Fernanda Becerra Coronel, Juan Camilo Duran Bohorquez

## 1. Decisiones de seguridad en la autenticación
- ¿Por qué Google + Firebase y no contraseñas propias?
  - Porque es más cómodo y seguro solo validar los tokens de Google que guardar las contraseñas de los usuarios en una base de datos y mantenerla segura. Si alguien roba nuestra base de datos, no encuentra contraseñas de los usuarios (solo el hash de la del admin).
- ¿Qué verifica exactamente la API en cada token y por qué no basta con "leerlo"?
  - Verifica la firma con los certificados de Google (que no se modificó), que no esté vencido, que sea para nuestro proyecto de Firebase (torneo-futbol-g5), que lo haya emitido Google, que traiga el uid, que haya entrado con Google y que el usuario esté activo. No basta con leerlo porque el contenido del token es texto en base64: cualquiera puede escribir uno falso con el correo de otra persona.
- ¿Por qué identificamos al usuario por su uid y no por su correo?
  - Porque el uid nunca cambia y es único por cuenta; el correo puede cambiar o una cuenta borrada puede dejarlo libre para otra persona.
- ¿Por qué creado_por sale del token y no del cuerpo de la petición?
  - Porque el cuerpo de la petición lo escribe el cliente: cualquiera podría mandar el id de otro usuario y crear registros a su nombre. El token, en cambio, ya está verificado, así que no se puede falsificar.
- ¿Cuándo respondemos 401 y cuándo 403?
  - 401 cuando no sabemos quién es: se intenta crear, editar o borrar sin token, o el token es inválido (aunque sea un GET).
  - 403 cuando ya sabemos quién es, pero el registro no es suyo.
- ¿Por qué CORS solo permite el dominio de Vercel? (y que CORS no reemplaza los permisos)
  - CORS solo permite el dominio de Vercel para que el navegador no le entregue las respuestas de nuestra API a otra página web. Pero CORS lo aplica el navegador, no el servidor: desde Postman o Bruno se puede llamar igual. Por eso la seguridad real está en verificar los tokens y en que solo el dueño puede modificar sus registros.

## 2. Qué es secreto y dónde está
| Valor | ¿Secreto? | Dónde está |
|---|---|---|
| SECRET_KEY | Sí | Render (generada) |
| DATABASE_URL | Sí | Render |
| Contraseña del superusuario | Sí | Render |
| FIREBASE_PROJECT_ID | No | Render y .env local |
| VITE_FIREBASE_* (apiKey...) | No, es pública; la protegen los dominios autorizados y la verificación en la API | Vercel y .env local |
| Tokens de prueba | Sí | Variables secretas de Bruno, nunca en archivos |
| CORS_ALLOWED_ORIGINS | No | Render y .env local |
| VITE_API_URL | No, es la URL pública de la API | Vercel y .env local |
| DJANGO_SUPERUSER_USERNAME y EMAIL | No | Render |
| DEBUG | No | No se define en Render; el código la deja en False al detectar Render. En .env local, True |

No se subieron archivos .env al repo: los originales están en el .gitignore. En el repo solo están los .env.example, con los nombres de las variables y sin valores.

## 3. Qué le corregimos al agente
- Diseño (F2):
  - De las propuestas de estilo elegimos la 3, pero le cambiamos la barra superior a verde sólido, sin rayas. Lo dejamos anotado en AGENTS.md y en el prompt de F2 para que el agente lo respetara en todas las páginas.
- F5 (verificación del token):
  - Antes de aprobar el plan le pedimos cuatro ajustes: leer los datos del token con .get() (un campo faltante daba KeyError, o sea 500 y no 401); rechazar usuarios inactivos (una autenticación propia no revisa is_active sola); agregar clock_skew_in_seconds=10 para evitar "Token used too early"; y probar un POST sin token, que debe dar 401 con WWW-Authenticate (si no, sería 403).
  - Aceptamos algo que agregó el agente: si FIREBASE_PROJECT_ID está vacío, la API responde 401 como defensa extra. En Render la app ni arranca sin esa variable.
  - El agente propuso, fuera de la tarea, reutilizar la conexión con Google; lo sacamos a su propio PR (#31).
- F6 (validaciones):
  - El campo numero cortaba los negativos antes de llegar a validate_numero, así que salía otro mensaje. Lo declaramos como IntegerField() a mano.
- F8 (registrar resultado):
  - Aceptamos algo que agregó el agente: max_value=99 en los goles. En ResultadoSerializer los goles se declaran a mano con IntegerField(), así que no tienen el tope del modelo; sin max_value, un número enorme desbordaba la columna de Postgres y daba 500. Con él da 400.
  - Le corregimos el plan: decía que el 401 salía de get_object(), pero sale antes, del permiso general. get_object() es el que da el 404 (no existe) y el 403 (no es el dueño).
- F12 (formulario):
  - El formulario mandaba posicion: "" y salía `"" no es una elección válida`. Nos pareció poco intuitivo. Ahora no manda campos vacíos y sale "Este campo es requerido."
- F13 (registrar resultado en la página):
  - El plan ponía min="0" en los goles; el navegador habría bloqueado el -1 y nunca se vería el mensaje de la API. Lo quitamos (noValidate).