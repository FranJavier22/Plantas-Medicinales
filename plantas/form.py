from django import forms
from .models import PlantIdentification


class PlantIdentificationForm(forms.ModelForm):
    """
    Formulario para subir imagen de planta
    """
    
    ORGAN_CHOICES = [
        ('auto', 'Auto-detectar'),
        ('flower', 'Flor'),
        ('leaf', 'Hoja'),
        ('fruit', 'Fruto'),
        ('bark', 'Corteza'),
        ('habit', 'Hábito (planta completa)'),
        ('other', 'Otro'),
    ]
    
    organ = forms.ChoiceField(
        choices=ORGAN_CHOICES,
        initial='auto',
        label='Parte de la planta',
        help_text='Selecciona qué parte de la planta se muestra en la imagen',
        widget=forms.Select(attrs={
            'class': 'form-select',
        })
    )
    
    class Meta:
        model = PlantIdentification
        fields = ['image', 'organ']
        widgets = {
            'image': forms.FileInput(attrs={
                'class': 'form-control',
                'accept': 'image/*',
                'capture': 'environment',  # Abre cámara en móviles
                'id': 'imageInput'
            })
        }
        labels = {
            'image': 'Imagen de la planta',
        }
        help_texts = {
            'image': 'Sube una foto clara de la planta (máximo 10MB)',
        }
    
    def clean_image(self):
        """Validar que la imagen sea válida"""
        image = self.cleaned_data.get('image')
        
        if image:
            # Validar tamaño del archivo (máximo 10MB)
            if image.size > 10 * 1024 * 1024:
                raise forms.ValidationError('La imagen es demasiado grande. El tamaño máximo es 10MB.')
            
            # Validar tipo de archivo
            if not image.content_type in ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']:
                raise forms.ValidationError('Formato de imagen no válido. Usa JPG, PNG o WEBP.')
        
        return image