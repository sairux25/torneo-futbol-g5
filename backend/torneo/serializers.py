from rest_framework import serializers

from .models import Equipo, Jugador, Partido


class EquipoSerializer(serializers.ModelSerializer):
    creado_por_nombre = serializers.CharField(source="creado_por.first_name", read_only=True)

    class Meta:
        model = Equipo
        fields = ["id", "nombre", "ciudad", "creado_por", "creado_por_nombre"]
        read_only_fields = ["creado_por"]


class JugadorSerializer(serializers.ModelSerializer):
    equipo_nombre = serializers.CharField(source="equipo.nombre", read_only=True)
    creado_por_nombre = serializers.CharField(source="creado_por.first_name", read_only=True)

    class Meta:
        model = Jugador
        fields = [
            "id",
            "nombre",
            "numero",
            "posicion",
            "equipo",
            "equipo_nombre",
            "creado_por",
            "creado_por_nombre",
        ]
        read_only_fields = ["creado_por"]


class PartidoSerializer(serializers.ModelSerializer):
    local_nombre = serializers.CharField(source="local.nombre", read_only=True)
    visitante_nombre = serializers.CharField(source="visitante.nombre", read_only=True)
    creado_por_nombre = serializers.CharField(source="creado_por.first_name", read_only=True)

    class Meta:
        model = Partido
        fields = [
            "id",
            "local",
            "local_nombre",
            "visitante",
            "visitante_nombre",
            "fecha",
            "estadio",
            "goles_local",
            "goles_visitante",
            "estado",
            "creado_por",
            "creado_por_nombre",
        ]
        read_only_fields = ["goles_local", "goles_visitante", "estado", "creado_por"]
