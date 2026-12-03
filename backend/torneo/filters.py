import django_filters

from .models import Partido


class PartidoFilter(django_filters.FilterSet):
    # Rango de fechas por día: ?fecha__date__gte=2026-12-01&fecha__date__lte=2026-12-31
    fecha__date__gte = django_filters.DateFilter(field_name="fecha", lookup_expr="date__gte")
    fecha__date__lte = django_filters.DateFilter(field_name="fecha", lookup_expr="date__lte")

    class Meta:
        model = Partido
        fields = ["estado", "local", "visitante"]
