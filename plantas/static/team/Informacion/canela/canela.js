document.addEventListener('DOMContentLoaded', function() {
    // Variables
    const sections = document.querySelectorAll('.content-section');
    const navButtons = document.querySelectorAll('.nav-button');
    let activeSection = 'canela';

    // Función para mostrar sección
    window.mostrarSeccion = function(seccionId) {
        // Ocultar todas las secciones
        sections.forEach(section => {
            section.classList.remove('active');
        });

        // Remover clase active de todos los botones
        navButtons.forEach(button => {
            button.classList.remove('active');
        });

        // Mostrar la sección seleccionada
        const seccionSeleccionada = document.getElementById(seccionId);
        if (seccionSeleccionada) {
            seccionSeleccionada.classList.add('active');
            // Añadir clase active al botón correspondiente
            const botonActivo = Array.from(navButtons).find(button => 
                button.onclick.toString().includes(seccionId)
            );
            if (botonActivo) {
                botonActivo.classList.add('active');
            }
        }

        // Actualizar sección activa
        activeSection = seccionId;

        // Scroll suave a la sección
        window.scrollTo({
            top: document.querySelector('.hero').offsetHeight,
            behavior: 'smooth'
        });
    };

    // Animación de scroll para la navegación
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

    // Inicializar la primera sección como activa
    mostrarSeccion('canela');

    // Animación de entrada para las cards
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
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

    // Añadir botón de descarga a la sección "canela"
    const mainSection = document.getElementById('canela');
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

    // Función para generar PDF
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
        const lineHeight = 7;

        let cursorY = 20;

        function checkAddPage(linesNeeded) {
            if (cursorY + linesNeeded * lineHeight > pageHeight - 20) {
                doc.addPage();
                cursorY = 20;
            }
        }

        function textJustify(text, x, y, maxWidth, lineHeight) {
            const lines = doc.splitTextToSize(text, maxWidth);
            lines.forEach((line, i) => {
                if (i < lines.length - 1) {
                    justifyLine(line, x, y, maxWidth);
                } else {
                    doc.text(line, x, y);
                }
                y += lineHeight;
                cursorY = y;
            });
        }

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
        doc.setTextColor(92, 44, 15); // marrón oscuro para canela
        doc.text('Ficha Técnica - Canela', marginLeft, cursorY);
        cursorY += 20;

        // Nombre científico (negrita + cursiva + subrayado)
        doc.setFontSize(14);
        doc.setFont('times', 'bold');
        doc.text('Nombre científico:', marginLeft, cursorY);
        const nombreCientifico = 'Cinnamomum verum';
        const nombreX = marginLeft + 55;
        doc.setFont('times', 'bolditalic');
        doc.text(nombreCientifico, nombreX, cursorY);
        const nombreWidth = doc.getTextWidth(nombreCientifico);
        doc.setLineWidth(0.5);
        doc.line(nombreX, cursorY + 1, nombreX + nombreWidth, cursorY + 1);
        cursorY += lineHeight;

        // Nombres comunes
        doc.setFont('times', 'bold');
        doc.text('Nombres comunes:', marginLeft, cursorY);
        doc.setFont('times', 'normal');
        doc.text('Canela, canela de Ceilán, casia', marginLeft + 55, cursorY);
        cursorY += lineHeight;

        // Descripción (justificada)
        doc.setFont('times', 'bold');
        doc.text('Descripción:', marginLeft, cursorY);
        cursorY += lineHeight;
        doc.setFont('times', 'normal');
        const description = 'La canela es una especia aromática obtenida de la corteza interna de árboles del género Cinnamomum. Es apreciada tanto en la cocina como en la medicina tradicional por su sabor dulce y sus propiedades antioxidantes y antiinflamatorias.';
        const descriptionLines = doc.splitTextToSize(description, usableWidth);
        checkAddPage(descriptionLines.length);
        textJustify(description, marginLeft, cursorY, usableWidth, lineHeight);

        // Variedades principales (lista)
        const varieties = [
            'Canela de Ceilán - (Cinnamomum verum)',
            'Canela Cassia - (Cinnamomum cassia)',
            'Canela Saigón - (Cinnamomum loureiroi)'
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
            'Luz: Prefiere luz indirecta brillante; no expuesto al sol intenso',
            'Riego: Mantener tierra húmeda, sin encharcar',
            'Temperatura: Clima tropical, ideal 20–30°C; evitar heladas',
            'Suelo: Rico en materia orgánica y bien drenado'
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

        // Usos medicinales y prácticos (separados)
        checkAddPage(1);
        doc.setFont('times', 'bold');
        doc.text('Usos Medicinales:', marginLeft, cursorY);
        cursorY += lineHeight;
        const usosMedicinales = [
            'Regulación de la glucosa en sangre',
            'Propiedades antioxidantes',
            'Mejora de la digestión',
            'Efecto antiinflamatorio'
        ];
        doc.setFont('times', 'normal');
        usosMedicinales.forEach(item => {
            checkAddPage(1);
            doc.text(`• ${item}`, marginLeft + 5, cursorY);
            cursorY += lineHeight;
        });

        cursorY += lineHeight / 2;
        checkAddPage(1);
        doc.setFont('times', 'bold');
        doc.text('Usos Prácticos:', marginLeft, cursorY);
        cursorY += lineHeight;
        const usosPracticos = [
            'Especia en repostería y cocina',
            'Aromaterapia',
            'Productos cosméticos',
            'Infusiones y tés'
        ];
        doc.setFont('times', 'normal');
        usosPracticos.forEach(item => {
            checkAddPage(1);
            doc.text(`• ${item}`, marginLeft + 5, cursorY);
            cursorY += lineHeight;
        });

        // Precauciones
        const precautions = [
            'No exceder 2–4 g diarios de canela',
            'Puede causar irritación gastrointestinal en altas dosis',
            'Evitar en embarazo y lactancia sin supervisión médica',
            'Consultar con profesional ante tratamiento de diabetes',
            'Alérgicos a aceite esencial de canela deben evitar su uso'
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

        doc.save('ficha-canela.pdf');
    }
});
