from django.shortcuts import render, redirect, get_object_or_404
from django.contrib import messages
from django.conf import settings
from .models import PlantIdentification
from .form import PlantIdentificationForm
import requests
from PIL import Image
from io import BytesIO


class PlantNetService:
    """
    Servicio para interactuar con la API de PlantNet
    Documentación: https://my.plantnet.org/doc
    """

    @staticmethod
    def identify_plant(image_file, organ='auto'):
        try:
            api_url = f"{settings.PLANTNET_API_URL}?api-key={settings.PLANTNET_API_KEY}"
            image = Image.open(image_file)

            if image.mode in ('RGBA', 'LA', 'P'):
                background = Image.new('RGB', image.size, (255, 255, 255))
                if image.mode == 'P':
                    image = image.convert('RGBA')
                background.paste(
                    image,
                    mask=image.split()[-1] if image.mode in ('RGBA', 'LA') else None
                )
                image = background

            max_size = 1500
            if max(image.size) > max_size:
                image.thumbnail((max_size, max_size), Image.Resampling.LANCZOS)

            img_byte_arr = BytesIO()
            image.save(img_byte_arr, format='JPEG', quality=85)
            img_byte_arr.seek(0)

            files = {
                'images': ('plant.jpg', img_byte_arr, 'image/jpeg')
            }

            data = {
                'organs': organ
            }

            response = requests.post(
                api_url,
                files=files,
                data=data,
                timeout=30
            )

            response.raise_for_status()
            return response.json()

        except requests.exceptions.Timeout:
            return {"error": "La petición a PlantNet tardó demasiado tiempo. Por favor, intenta nuevamente."}

        except requests.exceptions.HTTPError as e:
            if e.response.status_code == 401:
                return {"error": "API key inválida. Por favor, verifica tu configuración."}
            elif e.response.status_code == 404:
                return {"error": "No se pudo identificar la planta. Intenta con una imagen más clara."}
            else:
                return {"error": f"Error HTTP {e.response.status_code}: {str(e)}"}

        except requests.exceptions.RequestException as e:
            return {"error": f"Error al conectar con PlantNet API: {str(e)}"}

        except Exception as e:
            return {"error": f"Error al procesar la imagen: {str(e)}"}

    @staticmethod
    def get_mexican_common_names(scientific_name):
        """
        Obtiene nombres comunes usados en México usando iNaturalist.
        México: preferred_place_id = 6793
        """

        url = "https://api.inaturalist.org/v1/taxa"
        params = {
            "q": scientific_name,
            "preferred_place_id": 6793,  # México
            "locale": "es"
        }

        try:
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()

            data = response.json()

            if data.get("results"):
                taxon = data["results"][0]
                common_names = taxon.get("preferred_common_name")
                
                # Puede venir como string o lista, normalizamos a lista
                if common_names:
                    return [common_names]

                # Alternativa: otros nombres comunes
                all_common = taxon.get("common_names", [])
                
                names_es_mx = [
                    item["name"]
                    for item in all_common
                    if item.get("locale") == "es" 
                ]

                return names_es_mx

        except Exception:
            return []

        return []

    @staticmethod
    def parse_identification_result(api_response):
        if "error" in api_response:
            return None

        try:
            results = api_response.get("results", [])

            if not results:
                return None

            best_match = results[0]

            species = best_match.get("species", {})
            score = best_match.get("score", 0)

            scientific_name = species.get("scientificNameWithoutAuthor", "")
            common_names = species.get("commonNames", [])
            mexican_names = PlantNetService.get_mexican_common_names(scientific_name)

            plant_name = ""
            if mexican_names:
                plant_name = mexican_names[0]
                final_common_names = mexican_names
            elif common_names:
                spanish_names = [name for name in common_names if isinstance(name, str)]
                plant_name = spanish_names[0] if spanish_names else scientific_name
                final_common_names = spanish_names
            else:
                plant_name = scientific_name
                final_common_names = []

            family_name = species.get("family", {})
            family = (
                family_name.get("scientificNameWithoutAuthor", "")
                if isinstance(family_name, dict)
                else family_name
            )

            genus_name = species.get("genus", {})
            genus = (
                genus_name.get("scientificNameWithoutAuthor", "")
                if isinstance(genus_name, dict)
                else genus_name
            )

            return {
                "plant_name": plant_name or "Planta no identificada",
                "scientific_name": scientific_name,
                "family": family,
                "genus": genus,
                "confidence": score * 100,
                "common_names": final_common_names[:10],
                "api_response": api_response,
                "is_identified": True,
            }

        except Exception as e:
            print(f"Error al procesar respuesta de PlantNet API: {str(e)}")
            return None


# ===============================
# Vistas de la aplicación
# ===============================

# --- NUEVA vista: página principal (index del proyecto TEAM) ---
def home(request):
    return render(request, 'team/index.html')


# --- Vista sencilla para la página principal de la app plantas ---
def plantas_index(request):
    return render(request, 'plantas/index.html')


def upload_plant(request):
    if request.method == 'POST':
        form = PlantIdentificationForm(request.POST, request.FILES)

        if form.is_valid():
            plant = form.save(commit=False)
            organ = form.cleaned_data.get('organ', 'auto')
            plant.organ = organ
            plant.save()

            try:
                api_response = PlantNetService.identify_plant(plant.image, organ)
                parsed_result = PlantNetService.parse_identification_result(api_response)

                if parsed_result:
                    plant.plant_name = parsed_result['plant_name']
                    plant.scientific_name = parsed_result['scientific_name']
                    plant.family = parsed_result['family']
                    plant.genus = parsed_result['genus']
                    plant.confidence = parsed_result['confidence']
                    plant.common_names = parsed_result['common_names']
                    plant.api_response = parsed_result['api_response']
                    plant.is_identified = True
                    plant.save()

                    messages.success(
                        request,
                        f'¡Planta identificada! {plant.plant_name} con {plant.confidence:.1f}% de confianza.'
                    )
                    return redirect('plant_detail', pk=plant.pk)
                else:
                    error_msg = api_response.get('error', 'No se pudo identificar la planta.')
                    messages.warning(request, error_msg)
                    plant.plant_name = "No identificada"
                    plant.is_identified = False
                    plant.save()

            except Exception as e:
                messages.error(request, f'Error durante la identificación: {str(e)}')
                plant.delete()

        else:
            messages.error(request, 'Por favor, corrige los errores en el formulario.')
    else:
        form = PlantIdentificationForm()

    total_identifications = PlantIdentification.objects.count()
    successful_identifications = PlantIdentification.objects.filter(is_identified=True).count()

    return render(request, 'plantas/upload.html', {
        'form': form,
        'total_identifications': total_identifications,
        'successful_identifications': successful_identifications,
    })


def plant_detail(request, pk):
    plant = get_object_or_404(PlantIdentification, pk=pk)

    context = {
        'plant': plant,
        'best_result': plant.best_result,
        'alternative_results': plant.alternative_results,
    }

    return render(request, 'plantas/detail.html', context)


def plant_list(request):
    plants = PlantIdentification.objects.all().order_by('-uploaded_at')

    filter_type = request.GET.get('filter', 'all')

    if filter_type == 'identified':
        plants = plants.filter(is_identified=True)
    elif filter_type == 'unidentified':
        plants = plants.filter(is_identified=False)

    return render(request, 'plantas/list.html', {
        'plants': plants,
        'total_count': PlantIdentification.objects.count(),
        'identified_count': PlantIdentification.objects.filter(is_identified=True).count(),
        'filter_type': filter_type,
    })


def delete_plant(request, pk):
    plant = get_object_or_404(PlantIdentification, pk=pk)

    if request.method == 'POST':
        plant.delete()
        messages.success(request, 'Identificación eliminada correctamente.')
        return redirect('plant_list')

    return render(request, 'plantas/confirm_delete.html', {'plant': plant})


def identificar_planta(request):
    return render(request, 'plantas/identificar.html')
