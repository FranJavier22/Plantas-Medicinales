from django.contrib import admin
from .models import PlantIdentification


@admin.register(PlantIdentification)
class PlantIdentificationAdmin(admin.ModelAdmin):
    list_display = [
        'id',
        'plant_name',
        'scientific_name',
        'confidence',
        'organ',
        'is_identified',
        'uploaded_at'
    ]
    list_filter = [
        'is_identified',
        'organ',
        'uploaded_at'
    ]
    search_fields = [
        'plant_name',
        'scientific_name',
        'family',
        'genus'
    ]
    readonly_fields = [
        'uploaded_at',
        'api_response'
    ]
    list_per_page = 20
    
    fieldsets = (
        ('Imagen', {
            'fields': ('image', 'organ', 'uploaded_at')
        }),
        ('Identificación', {
            'fields': (
                'is_identified',
                'plant_name',
                'scientific_name',
                'family',
                'genus',
                'confidence'
            )
        }),
        ('Datos Adicionales', {
            'fields': ('common_names', 'api_response'),
            'classes': ('collapse',)
        }),
    )
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.select_related()