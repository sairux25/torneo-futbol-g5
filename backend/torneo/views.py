from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticatedOrReadOnly

from .acceso import SoloDuenoPuedeModificar
from .filters import PartidoFilter
from .models import Equipo, Jugador, Partido
from .serializers import EquipoSerializer, JugadorSerializer, PartidoSerializer

PERMISOS = [IsAuthenticatedOrReadOnly, SoloDuenoPuedeModificar]


class GuardarCreadorMixin:
    """El creador sale del token verificado; lo que mande el cliente se ignora."""

    def perform_create(self, serializer):
        serializer.save(creado_por=self.request.user)


class EquipoViewSet(GuardarCreadorMixin, viewsets.ModelViewSet):
    queryset = Equipo.objects.select_related("creado_por")
    serializer_class = EquipoSerializer
    permission_classes = PERMISOS
    search_fields = ["nombre", "ciudad"]
    ordering_fields = ["nombre", "ciudad"]
    ordering = ["nombre"]


class JugadorViewSet(GuardarCreadorMixin, viewsets.ModelViewSet):
    # Recurso principal.
    queryset = Jugador.objects.select_related("equipo", "creado_por")
    serializer_class = JugadorSerializer
    permission_classes = PERMISOS
    filterset_fields = ["equipo", "posicion"]
    search_fields = ["nombre"]
    ordering_fields = ["numero", "nombre"]
    ordering = ["numero"]


class PartidoViewSet(GuardarCreadorMixin, viewsets.ModelViewSet):
    queryset = Partido.objects.select_related("local", "visitante", "creado_por")
    serializer_class = PartidoSerializer
    permission_classes = PERMISOS
    filterset_class = PartidoFilter
    ordering_fields = ["fecha"]
    ordering = ["fecha"]
