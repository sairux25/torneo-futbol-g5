from django.db.models import Q
from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework import serializers, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.response import Response

from .acceso import SoloDuenoPuedeModificar
from .filters import PartidoFilter
from .models import Equipo, Jugador, Partido
from .serializers import (
    EquipoSerializer,
    JugadorSerializer,
    PartidoSerializer,
    ResultadoSerializer,
)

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

    @extend_schema(
        summary="Partidos de un equipo",
        description="Partidos donde el equipo juega como local o como visitante, ordenados por fecha.",
        responses={
            200: PartidoSerializer(many=True),
            404: OpenApiResponse(description="El equipo no existe."),
        },
    )
    @action(detail=True, methods=["get"])
    def partidos(self, request, pk=None):
        # get_object() da 404 si el equipo no existe y aplica los permisos de objeto.
        equipo = self.get_object()
        partidos = (
            Partido.objects.filter(Q(local=equipo) | Q(visitante=equipo))
            .select_related("local", "visitante", "creado_por")
            .order_by("fecha")
        )
        return Response(PartidoSerializer(partidos, many=True).data)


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

    @extend_schema(
        summary="Registrar el resultado de un partido",
        description=(
            "Guarda el marcador y pasa el partido a 'jugado'. Solo lo puede hacer quien "
            "creó el partido, y solo una vez."
        ),
        request=ResultadoSerializer,
        responses={
            200: PartidoSerializer,
            400: OpenApiResponse(
                description="El partido ya tenía resultado, falta un valor o alguno es negativo."
            ),
            401: OpenApiResponse(description="No hay sesión o el token no es válido."),
            403: OpenApiResponse(description="Solo quien creó el partido puede registrar el resultado."),
            404: OpenApiResponse(description="El partido no existe."),
        },
    )
    @action(detail=True, methods=["post"], url_path="registrar-resultado")
    def registrar_resultado(self, request, pk=None):
        # get_object() aplica SoloDuenoPuedeModificar: si no es el creador, 403.
        partido = self.get_object()

        if partido.estado == Partido.Estado.JUGADO:
            raise serializers.ValidationError({"estado": "Este partido ya tiene resultado."})

        resultado = ResultadoSerializer(data=request.data)
        resultado.is_valid(raise_exception=True)

        partido.goles_local = resultado.validated_data["goles_local"]
        partido.goles_visitante = resultado.validated_data["goles_visitante"]
        partido.estado = Partido.Estado.JUGADO
        partido.save(update_fields=["goles_local", "goles_visitante", "estado"])

        return Response(PartidoSerializer(partido).data)
