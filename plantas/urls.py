from django.urls import path
from . import views

urlpatterns = [
    # Página principal del sitio -> index del proyecto estático TEAM
    path('', views.home, name='home'),

    # Sección del sistema en Django
    path('plantas/', views.plantas_index, name='plantas_index'),

    path('plantas/upload/', views.upload_plant, name='upload_plant'),
    path('plantas/identificar/', views.identificar_planta, name='identificar_planta'),

    path('plantas/list/', views.plant_list, name='plant_list'),
    path('plantas/plant/<int:pk>/', views.plant_detail, name='plant_detail'),
    path('plantas/plant/<int:pk>/delete/', views.delete_plant, name='delete_plant'),
]