"""
Configuración del proyecto.

Lee lo sensible de variables de entorno, así el mismo código corre en tu
Codespace (modo desarrollo, SQLite) y en Render (modo producción, Postgres).
"""
import os
from pathlib import Path

import dj_database_url
from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent

# En local, las variables se leen de backend/.env si existe.
# En Render no hay .env: las variables vienen del panel.
load_dotenv(BASE_DIR / ".env")

# ----------------------------------------------------------------------
# Entorno
# ----------------------------------------------------------------------
EN_RENDER = "RENDER" in os.environ          # Render define esta variable
EN_CODESPACES = "CODESPACES" in os.environ  # GitHub Codespaces también

# En Render la llave es obligatoria; el valor por defecto solo sirve en local.
SECRET_KEY = os.environ.get("SECRET_KEY")
if not SECRET_KEY:
    if EN_RENDER:
        raise ImproperlyConfigured("Falta la variable SECRET_KEY.")
    SECRET_KEY = "solo-para-desarrollo-local"

# ID del proyecto de Firebase: la API lo usa para verificar los tokens de Google.
FIREBASE_PROJECT_ID = os.environ.get("FIREBASE_PROJECT_ID", "")
if EN_RENDER and not FIREBASE_PROJECT_ID:
    raise ImproperlyConfigured("Falta la variable FIREBASE_PROJECT_ID.")

DEBUG = os.environ.get("DEBUG", "False" if EN_RENDER else "True") == "True"

ALLOWED_HOSTS = ["localhost", "127.0.0.1"]
CSRF_TRUSTED_ORIGINS = []

# Render: el dominio público llega en RENDER_EXTERNAL_HOSTNAME
render_host = os.environ.get("RENDER_EXTERNAL_HOSTNAME")
if render_host:
    ALLOWED_HOSTS.append(render_host)
    CSRF_TRUSTED_ORIGINS.append(f"https://{render_host}")

# Codespaces: el puerto 8000 se publica en <nombre>-8000.<dominio>
codespace = os.environ.get("CODESPACE_NAME")
dominio_cs = os.environ.get("GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN")
if codespace and dominio_cs:
    host_cs = f"{codespace}-8000.{dominio_cs}"
    ALLOWED_HOSTS.append(host_cs)
    CSRF_TRUSTED_ORIGINS.append(f"https://{host_cs}")

# Render y Codespaces reciben la petición por HTTPS y la reenvían a Django.
# Esto hace que los enlaces que arma DRF (next, previous) salgan con https.
if EN_RENDER or EN_CODESPACES:
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")

# En Render todo va por HTTPS: las cookies solo viajan cifradas.
if EN_RENDER:
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True

# CORS: solo los orígenes de la variable (separados por comas) pueden llamar
# a la API desde el navegador. En local: http://localhost:5173.
CORS_ALLOWED_ORIGINS = [
    origen.strip()
    for origen in os.environ.get("CORS_ALLOWED_ORIGINS", "").split(",")
    if origen.strip()
]
CORS_ALLOW_CREDENTIALS = False

# ----------------------------------------------------------------------
# Aplicaciones
# ----------------------------------------------------------------------
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    # Terceros
    "rest_framework",
    "django_filters",
    "drf_spectacular",
    "corsheaders",
    # Apps del proyecto
    "torneo",
    "usuarios",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",  # de primero, antes de responder
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"

# ----------------------------------------------------------------------
# Base de datos
# Sin DATABASE_URL usa SQLite (tu Codespace). En Render, DATABASE_URL
# apunta a la base Postgres.
# ----------------------------------------------------------------------
DATABASES = {
    "default": dj_database_url.config(
        default=f"sqlite:///{BASE_DIR / 'db.sqlite3'}",
        conn_max_age=600,
    )
}

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "es"
TIME_ZONE = "America/Bogota"
USE_I18N = True
USE_TZ = True

# ----------------------------------------------------------------------
# Archivos estáticos (estilos del admin y de la API navegable)
# WhiteNoise los sirve en Render sin un servidor aparte.
# ----------------------------------------------------------------------
STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage"
        if not DEBUG
        else "django.contrib.staticfiles.storage.StaticFilesStorage",
    },
}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# ----------------------------------------------------------------------
# Django REST Framework
# Paginación de 10 en 10 y filtros, búsqueda y orden en todas las listas.
# ----------------------------------------------------------------------
REST_FRAMEWORK = {
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    # Solo se acepta el ID token de Firebase; leer es público, escribir pide sesión.
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "usuarios.token_google.TokenGoogleAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticatedOrReadOnly",
    ],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 10,
    "DEFAULT_FILTER_BACKENDS": [
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.SearchFilter",
        "rest_framework.filters.OrderingFilter",
    ],
}

SPECTACULAR_SETTINGS = {
    "TITLE": "Torneo de fútbol · Grupo 5",
    "VERSION": "1.0.0",
}
