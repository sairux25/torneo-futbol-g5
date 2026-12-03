from rest_framework.routers import DefaultRouter

from .views import EquipoViewSet, JugadorViewSet, PartidoViewSet

router = DefaultRouter()
router.register("equipos", EquipoViewSet)
router.register("jugadores", JugadorViewSet)
router.register("partidos", PartidoViewSet)

urlpatterns = router.urls
