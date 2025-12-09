document.addEventListener('DOMContentLoaded', function() {
    const sections = document.querySelectorAll('.content-section');
    const navButtons = document.querySelectorAll('.nav-button');
    let activeSection = 'cebolla';

    window.mostrarSeccion = function(seccionId) {
        sections.forEach(section => section.classList.remove('active'));
        navButtons.forEach(button => button.classList.remove('active'));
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

    mostrarSeccion('cebolla');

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

    // Añadir botón "Descargar ficha"
    const mainSection = document.getElementById('cebolla');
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
        const lineHeight = 5.8; // Línea más compacta
        let cursorY = 20;

        function checkAddPage(linesNeeded) {
            if (cursorY + linesNeeded * lineHeight > pageHeight - 20) {
                doc.addPage();
                cursorY = 20;
            }
        }

        // Función para texto justificado sin separación exagerada entre palabras
        function addJustifiedText(text, x, y, maxWidth, lineHeight) {
            const lines = doc.splitTextToSize(text, maxWidth);
            lines.forEach((line, index) => {
                if (index === lines.length - 1) {
                    doc.text(line, x, y); // última línea alineada a la izquierda
                } else {
                    justifyLine(line, x, y, maxWidth);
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
            const textWidth = words.reduce((sum, w) => sum + doc.getTextWidth(w), 0);
            const spaceWidth = (maxWidth - textWidth) / spaceCount;

            let cursorX = x;
            words.forEach((word, i) => {
                doc.text(word, cursorX, y);
                cursorX += doc.getTextWidth(word) + spaceWidth;
            });
        }

        // Título
        doc.setFont('times', 'bold');
        doc.setFontSize(20);
        doc.setTextColor(27, 77, 46);
        doc.text('Ficha Técnica - Cebolla', marginLeft, cursorY);
        cursorY += 16;

        // Nombre científico
        const scientificNameLabel = 'Nombre científico:';
        const scientificName = 'Allium cepa';

        doc.setFontSize(13);
        doc.setFont('times', 'bold');
        doc.text(scientificNameLabel, marginLeft, cursorY);

        const nameX = marginLeft + doc.getTextWidth(scientificNameLabel) + 5;
        doc.setFont('times', 'bolditalic');
        doc.text(scientificName, nameX, cursorY);

        const nameWidth = doc.getTextWidth(scientificName);
        doc.setLineWidth(0.5);
        doc.line(nameX, cursorY + 1, nameX + nameWidth, cursorY + 1);
        cursorY += lineHeight;

        // Nombres comunes
        doc.setFont('times', 'bold');
        doc.text('Nombres comunes:', marginLeft, cursorY);
        doc.setFont('times', 'normal');
        const commonNames = 'Cebolla, cebolla común, cebollín (en germinados), ajo silvestre (pariente cercano)';
        const descLin = doc.splitTextToSize(commonNames, usableWidth);
        doc.text(commonNames, marginLeft + 40, cursorY);
        cursorY += lineHeight;

        // Descripción
        doc.setFont('times', 'bold');
        doc.text('Descripción:', marginLeft, cursorY);
        cursorY += lineHeight * 0.9;
        doc.setFont('times', 'normal');
        const description = 'La cebolla es una planta bulbosa originaria de Asia Central, cultivada y consumida en todo el mundo. Se caracteriza por su sabor ligeramente picante y aroma intenso. Además de su valor culinario, posee compuestos bioactivos con beneficios para la salud.';
        const descLines = doc.splitTextToSize(description, usableWidth);
        checkAddPage(descLines.length);
        addJustifiedText(description, marginLeft, cursorY, usableWidth, lineHeight);

        // Variedades principales (sin gran espacio extra con descripción)
        cursorY += descLines.length * lineHeight * 0.9;
        checkAddPage(1);
        doc.setFont('times', 'bold');
        doc.text('Variedades principales:', marginLeft, cursorY);
        cursorY += lineHeight;
        doc.setFont('times', 'normal');
        const varieties = [
            'Cebolla Amarilla - Sabor suave y dulce, ideal para cocinar.',
            'Cebolla Roja - Color vibrante, sabor más intenso y ligeramente picante.',
            'Cebolla Blanca - Textura crujiente y sabor más fuerte, excelente en crudo.'
        ];
        varieties.forEach(item => {
            doc.text(`• ${item}`, marginLeft + 5, cursorY);
            cursorY += lineHeight;
        });

        // Cuidados
        cursorY += 5;
        checkAddPage(1);
        doc.setFont('times', 'bold');
        doc.text('Cuidados:', marginLeft, cursorY);
        cursorY += lineHeight;
        doc.setFont('times', 'normal');
        const cares = [
            'Luz: Pleno sol, al menos 6 horas diarias.',
            'Riego: Moderado, suelo húmedo pero sin encharcar.',
            'Temperatura: Prefiere 13-25°C, sensible a heladas.',
            'Suelo: Suelo fértil y bien drenado, pH 6-7.'
        ];
        cares.forEach(item => {
            doc.text(`• ${item}`, marginLeft + 5, cursorY);
            cursorY += lineHeight;
        });

        // Usos culinarios y medicinales
        cursorY += 5;
        checkAddPage(1);
        doc.setFont('times', 'bold');
        doc.text('Usos culinarios:', marginLeft, cursorY);
        cursorY += lineHeight;
        doc.setFont('times', 'normal');
        const usosCulinarios = [
            'Base para sofritos y caldos.',
            'Ensaladas, salsas y encurtidos.',
            'Asadas, fritas o caramelizadas.'
        ];
        usosCulinarios.forEach(item => {
            doc.text(`• ${item}`, marginLeft + 5, cursorY);
            cursorY += lineHeight;
        });

        cursorY += 3;
        checkAddPage(1);
        doc.setFont('times', 'bold');
        doc.text('Propiedades medicinales:', marginLeft, cursorY);
        cursorY += lineHeight;
        doc.setFont('times', 'normal');
        const usosMedicinales = [
            'Propiedades antioxidantes.',
            'Acción antiinflamatoria.',
            'Mejora la digestión.',
            'Apoya la salud cardiovascular.'
        ];
        usosMedicinales.forEach(item => {
            doc.text(`• ${item}`, marginLeft + 5, cursorY);
            cursorY += lineHeight;
        });

        // Precauciones
        cursorY += 5;
        checkAddPage(1);
        doc.setFont('times', 'bold');
        doc.text('Precauciones:', marginLeft, cursorY);
        cursorY += lineHeight;
        doc.setFont('times', 'normal');
        const precautions = [
            'Puede causar irritación ocular al cortar.',
            'En personas sensibles, puede producir acidez o gases.',
            'Posibles alergias en contacto con la piel.',
            'Evitar consumo excesivo crudo en estómagos sensibles.',
            'Consultar al médico si se toman anticoagulantes.'
        ];
        precautions.forEach(item => {
            doc.text(`• ${item}`, marginLeft + 5, cursorY);
            cursorY += lineHeight;
        });

        doc.save('ficha-cebolla.pdf');
    }
});
