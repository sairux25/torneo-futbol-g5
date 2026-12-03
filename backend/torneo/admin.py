from django.contrib import admin

from .models import Equipo, Jugador, Partido


class CreadoPorAdminMixin:
    """creado_por es de solo lectura y se asigna con el usuario que crea el objeto."""

    readonly_fields = ("creado_por",)

    def save_model(self, request, obj, form, change):
        if not change:
            obj.creado_por = request.user
        super().save_model(request, obj, form, change)


@admin.register(Equipo)
class EquipoAdmin(CreadoPorAdminMixin, admin.ModelAdmin):
    list_display = ("nombre", "ciudad", "creado_por")
    search_fields = ("nombre", "ciudad")


@admin.register(Jugador)
class JugadorAdmin(CreadoPorAdminMixin, admin.ModelAdmin):
    list_display = ("numero", "nombre", "posicion", "equipo", "creado_por")
    list_filter = ("posicion", "equipo")
    search_fields = ("nombre",)


@admin.register(Partido)
class PartidoAdmin(CreadoPorAdminMixin, admin.ModelAdmin):
    list_display = (
        "local",
        "visitante",
        "fecha",
        "estadio",
        "estado",
        "goles_local",
        "goles_visitante",
        "creado_por",
    )
    list_filter = ("estado",)
