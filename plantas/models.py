from django.db import models
from django.utils import timezone


class PlantIdentification(models.Model):
    """
    Modelo para almacenar identificaciones de plantas usando PlantNet API
    """
    
    # Imagen subida por el usuario
    image = models.ImageField(upload_to='plant_images/%Y/%m/%d/')
    uploaded_at = models.DateTimeField(default=timezone.now)
    
    # Resultados de la identificación
    plant_name = models.CharField(max_length=255, blank=True, verbose_name="Nombre común")
    scientific_name = models.CharField(max_length=255, blank=True, verbose_name="Nombre científico")
    family = models.CharField(max_length=255, blank=True, verbose_name="Familia")
    genus = models.CharField(max_length=255, blank=True, verbose_name="Género")
    
    # Confianza de la identificación (0-100)
    confidence = models.FloatField(null=True, blank=True, verbose_name="Confianza %")
    
    # Datos adicionales
    common_names = models.JSONField(null=True, blank=True, verbose_name="Nombres comunes")
    
    # Órgano de la planta identificado (flower, leaf, fruit, bark, habit, other)
    organ = models.CharField(max_length=50, default='auto', verbose_name="Órgano")
    
    # Respuesta completa de la API de PlantNet
    api_response = models.JSONField(null=True, blank=True, verbose_name="Respuesta API")
    
    # Estado de la identificación
    is_identified = models.BooleanField(default=False, verbose_name="Identificada")
    
    class Meta:
        ordering = ['-uploaded_at']
        verbose_name = "Identificación de Planta"
        verbose_name_plural = "Identificaciones de Plantas"
    
    def __str__(self):
        if self.plant_name:
            return f"{self.plant_name} - {self.uploaded_at.strftime('%Y-%m-%d %H:%M')}"
        return f"No identificada - {self.uploaded_at.strftime('%Y-%m-%d %H:%M')}"
    
    @property
    def best_result(self):
        """Devuelve el mejor resultado de la identificación"""
        if self.api_response and 'results' in self.api_response:
            results = self.api_response['results']
            if results:
                return results[0]
        return None
    
    @property
    def alternative_results(self):
        """Devuelve los resultados alternativos (del 2 al 5)"""
        if self.api_response and 'results' in self.api_response:
            results = self.api_response['results']
            if len(results) > 1:
                return results[1:6]  # Máximo 5 alternativas
        return []