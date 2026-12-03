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
    # Se declara a mano y sin min_value/max_value: así el 0 y los negativos llegan a
    # validate_numero y no salen con el mensaje automático de DRF.
    numero = serializers.IntegerField()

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

    def validate_numero(self, valor):
        if valor < 1 or valor > 99:
            raise serializers.ValidationError("El número de camiseta debe estar entre 1 y 99.")
        return valor

    def validate(self, attrs):
        # En un PATCH puede faltar equipo o numero: se usan los que ya tiene el jugador.
        equipo = attrs.get("equipo", getattr(self.instance, "equipo", None))
        numero = attrs.get("numero", getattr(self.instance, "numero", None))

        repetidos = Jugador.objects.filter(equipo=equipo, numero=numero)
        if self.instance is not None:
            repetidos = repetidos.exclude(pk=self.instance.pk)
        if repetidos.exists():
            raise serializers.ValidationError(
                {"numero": [f"Ya existe un jugador con el número {numero} en este equipo."]}
            )
        return attrs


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

    def validate(self, attrs):
        # En un PATCH puede venir solo uno de los dos equipos: el otro sale del partido guardado.
        local = attrs.get("local", getattr(self.instance, "local", None))
        visitante = attrs.get("visitante", getattr(self.instance, "visitante", None))

        if local is not None and local == visitante:
            raise serializers.ValidationError(
                {"visitante": ["Un equipo no puede jugar contra sí mismo."]}
            )
        return attrs


MENSAJES_GOLES = {
    "required": "Este campo es obligatorio.",
    "null": "Este campo no puede ser nulo.",
    "invalid": "Debe ser un número entero.",
    "min_value": "Los goles no pueden ser negativos.",
    "max_value": "Los goles no pueden ser más de 99.",
}


class ResultadoSerializer(serializers.Serializer):
    """Cuerpo de POST /api/partidos/{id}/registrar-resultado/. Solo valida, no guarda."""

    # max_value evita que un número enorme desborde el campo en Postgres (error 500).
    goles_local = serializers.IntegerField(
        min_value=0, max_value=99, error_messages=MENSAJES_GOLES
    )
    goles_visitante = serializers.IntegerField(
        min_value=0, max_value=99, error_messages=MENSAJES_GOLES
    )
