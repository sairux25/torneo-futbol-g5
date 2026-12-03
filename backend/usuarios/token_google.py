"""
Autenticación de la API con el ID token de Firebase (inicio con Google).

El frontend manda "Authorization: Bearer <token>". Aquí se verifica la firma,
la expiración y la audiencia con google-auth, y luego el emisor, el uid y el
proveedor. Nunca se lee el token sin verificarlo ni se escribe en ningún lado.
"""
import google.auth.transport.requests
from django.conf import settings
from django.contrib.auth import get_user_model
from google.auth.exceptions import GoogleAuthError
from google.oauth2 import id_token
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed

MENSAJE_ERROR = "Token inválido o vencido."

# Se crea una sola vez para reutilizar la conexión con Google en cada verificación.
_peticion_google = google.auth.transport.requests.Request()


class TokenGoogleAuthentication(BaseAuthentication):
    def authenticate(self, request):
        header = request.META.get("HTTP_AUTHORIZATION")
        if not header:
            # Visitante: leer es público; los permisos deciden el resto.
            return None

        partes = header.split()
        if len(partes) != 2 or partes[0] != "Bearer":
            raise AuthenticationFailed(MENSAJE_ERROR)
        token = partes[1]

        # Sin ID del proyecto, google-auth no comprobaría la audiencia: se rechaza.
        if not settings.FIREBASE_PROJECT_ID:
            raise AuthenticationFailed(MENSAJE_ERROR)

        try:
            # Comprueba firma, expiración y audiencia (el ID del proyecto).
            datos = id_token.verify_firebase_token(
                token,
                _peticion_google,
                audience=settings.FIREBASE_PROJECT_ID,
                clock_skew_in_seconds=10,
            )
        except (ValueError, GoogleAuthError):
            raise AuthenticationFailed(MENSAJE_ERROR)

        if not isinstance(datos, dict):
            raise AuthenticationFailed(MENSAJE_ERROR)

        emisor = f"https://securetoken.google.com/{settings.FIREBASE_PROJECT_ID}"
        uid = datos.get("sub") or ""
        firebase = datos.get("firebase") or {}
        proveedor = firebase.get("sign_in_provider") if isinstance(firebase, dict) else None

        if datos.get("iss") != emisor or not uid or proveedor != "google.com":
            raise AuthenticationFailed(MENSAJE_ERROR)

        usuario, creado = get_user_model().objects.get_or_create(
            username=uid,
            defaults={
                "email": datos.get("email", "") or "",
                "first_name": (datos.get("name", "") or "")[:150],
            },
        )
        if creado:
            usuario.set_unusable_password()
            usuario.save()

        if not usuario.is_active:
            raise AuthenticationFailed(MENSAJE_ERROR)

        return (usuario, None)

    def authenticate_header(self, request):
        # Con esto DRF responde 401 (con WWW-Authenticate) en vez de 403.
        return 'Bearer realm="api"'
