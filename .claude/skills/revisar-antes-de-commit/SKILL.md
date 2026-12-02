---
name: revisar-antes-de-commit
description: Revisa el diff antes de cada commit según la sección "Antes de cada commit" de AGENTS.md. Úsala cuando el integrante vaya a hacer commit o pida revisar los cambios.
---

# Revisar antes de commit

El agente no hace commit ni push: solo revisa y reporta.

1. Lee el diff completo: `git status`, `git diff` y `git diff --staged`. Incluye los archivos nuevos sin seguimiento.
2. Busca y reporta cada uno de estos problemas con archivo y línea:
   - Llaves, tokens o contraseñas escritos en el código (SECRET_KEY, Bearer, apiKey, private_key...).
   - Archivos `.env` (solo se permite `.env.example`, sin valores) o JSON de credenciales.
   - `DEBUG=True` o `DEBUG = True` fijo.
   - `AllowAny`.
   - CORS abierto: `CORS_ALLOW_ALL_ORIGINS` o `CORS_ALLOW_CREDENTIALS = True`.
   - Tokens leídos sin verificar: base64, `jwt.decode` sin verificar la firma, `verify=False`.
   - `creado_por` tomado del cuerpo de la petición en vez de `request.user`.
   - Archivos que la tarea no debía tocar (por ejemplo `backend/herramientas/verificar.py`).
3. Responde con una lista corta: "Sin problemas" o cada hallazgo con lo que hay que corregir.
4. Recuerda el formato del mensaje de commit: en pasado ("Se agregó...").
