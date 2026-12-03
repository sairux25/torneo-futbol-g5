from django.conf import settings
from django.db import models


class Equipo(models.Model):
    nombre = models.CharField(max_length=100, unique=True)
    ciudad = models.CharField(max_length=100)
    creado_por = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="equipos_creados",
    )

    def __str__(self):
        return self.nombre


class Jugador(models.Model):
    class Posicion(models.TextChoices):
        PORTERO = "portero", "Portero"
        DEFENSA = "defensa", "Defensa"
        MEDIO = "medio", "Medio"
        DELANTERO = "delantero", "Delantero"

    nombre = models.CharField(max_length=100)
    numero = models.PositiveSmallIntegerField()
    posicion = models.CharField(max_length=10, choices=Posicion.choices)
    equipo = models.ForeignKey(
        Equipo,
        on_delete=models.PROTECT,
        related_name="jugadores",
    )
    creado_por = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="jugadores_creados",
    )

    class Meta:
        verbose_name_plural = "jugadores"

    def __str__(self):
        return f"{self.numero} · {self.nombre} ({self.equipo})"


class Partido(models.Model):
    class Estado(models.TextChoices):
        PROGRAMADO = "programado", "Programado"
        JUGADO = "jugado", "Jugado"

    local = models.ForeignKey(
        Equipo,
        on_delete=models.PROTECT,
        related_name="partidos_local",
    )
    visitante = models.ForeignKey(
        Equipo,
        on_delete=models.PROTECT,
        related_name="partidos_visitante",
    )
    fecha = models.DateTimeField()
    estadio = models.CharField(max_length=100)
    goles_local = models.PositiveSmallIntegerField(null=True, blank=True)
    goles_visitante = models.PositiveSmallIntegerField(null=True, blank=True)
    estado = models.CharField(
        max_length=10,
        choices=Estado.choices,
        default=Estado.PROGRAMADO,
    )
    creado_por = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="partidos_creados",
    )

    def __str__(self):
        return f"{self.local} vs {self.visitante} ({self.fecha:%Y-%m-%d %H:%M})"
