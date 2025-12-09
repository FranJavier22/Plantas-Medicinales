// fichas.js
document.addEventListener('DOMContentLoaded', () => {
  const btnGenerarFicha = document.getElementById('btnGenerarFicha');
  const contenedorFicha = document.getElementById('contenedorFicha');
  const selectPlantas = document.getElementById('selectPlantas');
  const fichaTecnica = document.getElementById('fichaTecnica');

  btnGenerarFicha.addEventListener('click', e => {
    e.preventDefault();
    if(contenedorFicha.style.display === 'block'){
      contenedorFicha.style.display = 'none';
      fichaTecnica.style.display = 'none';
      selectPlantas.value = "";
    } else {
      contenedorFicha.style.display = 'block';
    }
  });

  selectPlantas.addEventListener('change', async () => {
    const planta = selectPlantas.value;
    if(planta){
      // Aquí iría la función para obtener datos de la planta
      // Ejemplo: obtenerDatosPlanta(planta)
      const datos = await obtenerDatosPlanta(planta);
      mostrarFicha(datos);
    } else {
      fichaTecnica.style.display = 'none';
    }
  });

  function mostrarFicha(datos) {
    if(!datos) return;
    document.getElementById('ft-titulo').innerText = datos.nombre;
    document.getElementById('ft-nombre-cientifico').innerText = "Nombre científico: " + datos.nombre_cientifico;
    document.getElementById('ft-descripcion').innerText = "Descripción: " + datos.descripcion;
    document.getElementById('ft-propiedades').innerText = "Propiedades: " + datos.propiedades;
    document.getElementById('ft-partes-utilizadas').innerText = "Partes utilizadas: " + datos.partes_utilizadas;
    document.getElementById('ft-metodo-preparacion').innerText = "Método de preparación: " + datos.metodo_preparacion;
    document.getElementById('ft-precauciones').innerText = "Precauciones: " + datos.precauciones;
    fichaTecnica.style.display = 'block';
  }

  async function obtenerDatosPlanta(planta) {
    // Aquí el código para obtener datos, ya sea con fetch de HTML o JSON local
    // Por ahora retorno un ejemplo estático
    const datosEjemplo = {
      nombre: planta,
      nombre_cientifico: "Ejemplo Científico",
      descripcion: "Descripción ejemplo de la planta.",
      propiedades: "Propiedades ejemplo.",
      partes_utilizadas: "Partes ejemplo.",
      metodo_preparacion: "Método ejemplo.",
      precauciones: "Precauciones ejemplo."
    };
    return datosEjemplo;
  }
});

function descargarPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text(document.getElementById('ft-titulo').innerText, 10, 20);
  doc.setFontSize(12);
  let y = 30;
  [
    'ft-nombre-cientifico',
    'ft-descripcion',
    'ft-propiedades',
    'ft-partes-utilizadas',
    'ft-metodo-preparacion',
    'ft-precauciones'
  ].forEach(id => {
    const text = document.getElementById(id).innerText;
    doc.text(text, 10, y);
    y += 10;
  });
  doc.save(document.getElementById('ft-titulo').innerText + '_ficha_tecnica.pdf');
}
