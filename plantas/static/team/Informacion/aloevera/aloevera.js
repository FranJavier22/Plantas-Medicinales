document.addEventListener('DOMContentLoaded', function() {
    // Variables
    const sections = document.querySelectorAll('.content-section');
    const navButtons = document.querySelectorAll('.nav-button');
    let activeSection = 'aloe';

    // Función para mostrar sección
    window.mostrarSeccion = function(seccionId) {
        sections.forEach(section => {
            section.classList.remove('active');
        });
        navButtons.forEach(button => {
            button.classList.remove('active');
        });
        const seccionSeleccionada = document.getElementById(seccionId);
        if (seccionSeleccionada) {
            seccionSeleccionada.classList.add('active');
            const botonActivo = Array.from(navButtons).find(button =>
                button.onclick.toString().includes(seccionId)
            );
            if (botonActivo) botonActivo.classList.add('active');
        }
        activeSection = seccionId;
        window.scrollTo({
            top: document.querySelector('.hero').offsetHeight,
            behavior: 'smooth'
        });
    };

    // Scroll animation
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.backgroundColor = 'var(--white)';
            navbar.style.boxShadow = 'var(--shadow)';
        }
    });

    mostrarSeccion('aloe');

    // Animation for cards
    const observerOptions = { threshold: 0.1 };
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    document.querySelectorAll('.info-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'all 0.5s ease-out';
        observer.observe(card);
    });

    // Add download button
    const mainSection = document.getElementById('aloe');
    if (mainSection) {
        const downloadBtn = document.createElement('button');
        downloadBtn.textContent = 'Descargar ficha';
        downloadBtn.style.margin = '1rem 0';
        downloadBtn.style.padding = '0.5rem 1rem';
        downloadBtn.style.backgroundColor = 'var(--primary-color)';
        downloadBtn.style.color = 'white';
        downloadBtn.style.border = 'none';
        downloadBtn.style.borderRadius = '5px';
        downloadBtn.style.cursor = 'pointer';
        mainSection.querySelector('.info-card').appendChild(downloadBtn);

        downloadBtn.addEventListener('click', () => {
            generatePDF();
        });
    }

    // PDF generation function
    function generatePDF() {
        if (typeof window.jspdf === 'undefined') {
            alert('La librería jsPDF no está cargada.');
            return;
        }

        const doc = new window.jspdf.jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();

        const marginLeft = 20;
        const marginRight = 20;
        const usableWidth = pageWidth - marginLeft - marginRight;
        const lineHeight = 7; // adecuado para tamaño 10

        let cursorY = 20;

        // Añade página si no hay espacio para "linesNeeded" líneas
        function checkAddPage(linesNeeded) {
            if (cursorY + linesNeeded * lineHeight > pageHeight - 20) {
                doc.addPage();
                cursorY = 20;
            }
        }

        // Función para justificar texto línea por línea
        function textJustify(text, x, y, maxWidth, lineHeight) {
            const lines = doc.splitTextToSize(text, maxWidth);
            lines.forEach((line, i) => {
                if (i < lines.length - 1) {
                    justifyLine(line, x, y, maxWidth);
                } else {
                    // Última línea no justificada
                    doc.text(line, x, y);
                }
                y += lineHeight;
                cursorY = y;
            });
        }

        // Justificar una línea (excepto última línea de párrafo)
        function justifyLine(line, x, y, maxWidth) {
            const words = line.trim().split(/\s+/);
            if (words.length === 1) {
                doc.text(line, x, y);
                return;
            }

            const spaceCount = words.length - 1;
            const textWithoutSpaces = words.join('');
            const textWidth = doc.getTextWidth(textWithoutSpaces);
            const spaceWidth = (maxWidth - textWidth) / spaceCount;

            let cursorX = x;
            words.forEach((word, i) => {
                doc.text(word, cursorX, y);
                cursorX += doc.getTextWidth(word) + spaceWidth;
            });
        }

        // Título
        doc.setFont('times', 'bold');
        doc.setFontSize(22);
        doc.setTextColor(27, 77, 46);
        doc.text('Ficha Técnica - Aloe Vera', marginLeft, cursorY);
        cursorY += 20;

        // Nombre científico - EN NEGRITA (sin cursiva)
        doc.setFontSize(14);
        doc.setFont('times', 'bold');
        doc.text('Nombre científico:', marginLeft, cursorY);

        // Nombre científico - en negrita + cursiva + subrayado
        const nombreCientifico = 'Aloe barbadensis miller';
        const nombreX = marginLeft + 55;
        doc.setFont('times', 'bolditalic');
        doc.text(nombreCientifico, nombreX, cursorY);

        // Subrayar nombre científico
        const nombreWidth = doc.getTextWidth(nombreCientifico);
        doc.setLineWidth(0.5);
        doc.line(nombreX, cursorY + 1, nombreX + nombreWidth, cursorY + 1);

        cursorY += lineHeight;

        // Nombres comunes
        doc.setFont('times', 'bold');
        doc.text('Nombres comunes:', marginLeft, cursorY);
        doc.setFont('times', 'normal');
        doc.text('Aloe vera, sábila, aloe de Barbados', marginLeft + 55, cursorY);
        cursorY += lineHeight;

        // Descripción (justificada)
        doc.setFont('times', 'bold');
        doc.text('Descripción:', marginLeft, cursorY);
        cursorY += lineHeight;
        doc.setFont('times', 'normal');
        const description = 'El Aloe Vera es una planta suculenta perenne reconocida por sus propiedades curativas, especialmente su gel interior que se utiliza ampliamente en productos cosméticos, medicinales y para el cuidado de la piel. Originaria de regiones cálidas y secas, es fácil de cultivar en interiores o exteriores.';
        const descriptionLines = doc.splitTextToSize(description, usableWidth);
        checkAddPage(descriptionLines.length);
        textJustify(description, marginLeft, cursorY, usableWidth, lineHeight);

        // Variedades principales (listas sin justificar)
        const varieties = [
            'Aloe Vera - (Aloe barbadensis miller)',
            'Aloe Chinensis - (Aloe chinensis)',
            'Aloe Arborescens - (Aloe arborescens)'
        ];
        checkAddPage(1);
        doc.setFont('times', 'bold');
        doc.text('Variedades principales:', marginLeft, cursorY);
        cursorY += lineHeight;
        doc.setFont('times', 'normal');
        checkAddPage(varieties.length);
        varieties.forEach(item => {
            doc.text(`• ${item}`, marginLeft + 5, cursorY);
            cursorY += lineHeight;
        });

        // Cuidados
        const cares = [
            'Luz: Pleno sol o semisombra con buena iluminación',
            'Riego: Espaciado; dejar secar el sustrato completamente entre riegos',
            'Temperatura: Ideal entre 20-30°C, no tolera heladas',
            'Suelo: Arenoso, bien drenado; ideal mezcla para cactus',
            'Poda: Eliminar hojas secas o dañadas en la base'
        ];
        checkAddPage(1);
        doc.setFont('times', 'bold');
        doc.text('Cuidados:', marginLeft, cursorY);
        cursorY += lineHeight;
        doc.setFont('times', 'normal');
        checkAddPage(cares.length);
        cares.forEach(item => {
            doc.text(`• ${item}`, marginLeft + 5, cursorY);
            cursorY += lineHeight;
        });

        // Usos culinarios y medicinales
       // Usos culinarios y medicinales con subtítulos separados
checkAddPage(1);
doc.setFont('times', 'bold');
doc.text('Usos culinarios:', marginLeft, cursorY);
cursorY += lineHeight;

const usosCulinarios = [
    'Jugo detox (en pequeñas cantidades)',
    'Gel en batidos o aguas saborizadas',
    'Adición en productos saludables artesanales'
];

doc.setFont('times', 'normal');
usosCulinarios.forEach(item => {
    checkAddPage(1);
    doc.text(`• ${item}`, marginLeft + 5, cursorY);
    cursorY += lineHeight;
});

cursorY += lineHeight / 2; // Espacio extra entre secciones
checkAddPage(1);
doc.setFont('times', 'bold');
doc.text('Propiedades medicinales:', marginLeft, cursorY);
cursorY += lineHeight;

const propiedadesMedicinales = [
    'Hidratante y cicatrizante para la piel',
    'Alivio de quemaduras y picaduras',
    'Ayuda en problemas digestivos leves',
    'Propiedades antiinflamatorias y antibacterianas',
    'Estimula el sistema inmunológico'
];

doc.setFont('times', 'normal');
propiedadesMedicinales.forEach(item => {
    checkAddPage(1);
    doc.text(`• ${item}`, marginLeft + 5, cursorY);
    cursorY += lineHeight;
});


        // Precauciones
        const precautions = [
            'Evitar el consumo excesivo por vía oral',
            'Puede causar reacciones alérgicas en pieles sensibles',
            'No recomendado para mujeres embarazadas o lactantes sin supervisión médica',
            'Consultar antes de usar si se toman medicamentos para la diabetes',
            'El látex amarillo del aloe puede ser laxante y causar malestar'
        ];
        checkAddPage(1);
        doc.setFont('times', 'bold');
        doc.text('Precauciones:', marginLeft, cursorY);
        cursorY += lineHeight;
        doc.setFont('times', 'normal');
        checkAddPage(precautions.length);
        precautions.forEach(item => {
            doc.text(`• ${item}`, marginLeft + 5, cursorY);
            cursorY += lineHeight;
        });

        doc.save('ficha-aloe-vera.pdf');
    }
});
