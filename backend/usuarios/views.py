from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView


class MiPerfilView(APIView):
    """GET /api/yo/: datos del usuario que hace la petición (solo él ve su correo)."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        usuario = request.user
        return Response(
            {
                "id": usuario.id,
                "nombre": usuario.first_name,
                "correo": usuario.email,
            }
        )
