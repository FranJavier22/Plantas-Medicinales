document.addEventListener('DOMContentLoaded', function() {
    const sections = document.querySelectorAll('.content-section');
    const navButtons = document.querySelectorAll('.nav-button');
    let activeSection = 'albahaca';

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

    mostrarSeccion('albahaca');

    // Animación cards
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

    // Crear botón "Descargar ficha" en la sección albahaca
    const mainSection = document.getElementById('albahaca');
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

    // Función para generar PDF con datos extraídos del HTML (incluye cuidados, usos y precauciones)
    function generatePDF() {
        if (typeof window.jspdf === 'undefined') {
            alert('La librería jsPDF no está cargada.');
            return;
        }

        const doc = new window.jspdf.jsPDF();
        const marginLeft = 20;
        const marginRight = 20;
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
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
            words.forEach(word => {
                doc.text(word, cursorX, y);
                cursorX += doc.getTextWidth(word) + spaceWidth;
            });
        }

        // Función para agregar sección con título y contenido de lista o texto
        function addSection(title, contentText, isList = false) {
            doc.setFont('times', 'bold');
            doc.setFontSize(16);
            checkAddPage(2);
            doc.text(title, marginLeft, cursorY);
            cursorY += lineHeight;

            doc.setFont('times', 'normal');
            if (isList) {
                contentText.forEach(item => {
                    checkAddPage(1);
                    doc.text('• ' + item, marginLeft + 5, cursorY);
                    cursorY += lineHeight;
                });
            } else {
                checkAddPage(1);
                textJustify(contentText, marginLeft, cursorY, usableWidth, lineHeight);
                cursorY += lineHeight;
            }

            cursorY += 5; // espacio extra entre secciones
        }

        // Extraer datos de la sección albahaca
        const albahacaSection = document.getElementById('albahaca');
        const cuidadosSection = document.getElementById('cuidados');
        const usosSection = document.getElementById('usos');
        const precaucionesSection = document.getElementById('precauciones');

        // Título principal
        doc.setFont('times', 'bold');
        doc.setFontSize(22);
        doc.setTextColor(27, 77, 46);
        doc.text("Albahaca - Hierbas Aromáticas", marginLeft, cursorY);
        cursorY += 15;

        // Sobre la albahaca
        const titleAlbahaca = albahacaSection.querySelector('h2')?.textContent || 'Sobre la Albahaca';
        const scientificNameElem = albahacaSection.querySelector('.scientific-name p');
        let scientificName = '';
        if (scientificNameElem) {
            scientificName = scientificNameElem.textContent.replace('Nombre científico:', '').trim();
        }
        const commonNamesElem = albahacaSection.querySelector('.common-names p');
        let commonNames = '';
        if (commonNamesElem) {
            commonNames = commonNamesElem.textContent.replace('Nombres comunes:', '').trim();
        }
        const descriptionElem = albahacaSection.querySelector('.description p');
        let description = descriptionElem ? descriptionElem.textContent.trim() : '';
        const varietiesElems = albahacaSection.querySelectorAll('.varieties ul li');
        const varieties = Array.from(varietiesElems).map(li => li.textContent.trim());

        // Nombre científico
        doc.setFontSize(14);
        doc.setFont('times', 'bold');
        doc.text('Nombre científico:', marginLeft, cursorY);
        const nombreX = marginLeft + 55;
        doc.setFont('times', 'bolditalic');
        doc.text(scientificName, nombreX, cursorY);
        const nombreWidth = doc.getTextWidth(scientificName);
        doc.setLineWidth(0.5);
        doc.line(nombreX, cursorY + 1, nombreX + nombreWidth, cursorY + 1);
        cursorY += lineHeight;

        // Nombres comunes
        doc.setFont('times', 'bold');
        doc.text('Nombres comunes:', marginLeft, cursorY);
        doc.setFont('times', 'normal');
        doc.text(commonNames, marginLeft + 55, cursorY);
        cursorY += lineHeight;

        // Descripción justificada
        doc.setFont('times', 'bold');
        doc.text('Descripción:', marginLeft, cursorY);
        cursorY += lineHeight;
        doc.setFont('times', 'normal');
        checkAddPage(5);
        textJustify(description, marginLeft, cursorY, usableWidth, lineHeight);

        // Variedades principales (lista)
        addSection('Variedades principales:', varieties, true);

        // Cuidados
        if (cuidadosSection) {
            const cuidadosItems = Array.from(cuidadosSection.querySelectorAll('ul li'))
                .map(li => li.textContent.trim());
            addSection('Cuidados de la Albahaca:', cuidadosItems, true);
        }

        // Usos culinarios y medicinales
        if (usosSection) {
            const usosCulinarios = Array.from(usosSection.querySelectorAll('.culinary ul li'))
                .map(li => li.textContent.trim());
            const usosMedicinales = Array.from(usosSection.querySelectorAll('.medicinal ul li'))
                .map(li => li.textContent.trim());

            addSection('Usos Culinarios:', usosCulinarios, true);
            addSection('Propiedades Medicinales:', usosMedicinales, true);
        }

        // Precauciones
        if (precaucionesSection) {
            const precaucionesItems = Array.from(precaucionesSection.querySelectorAll('ul li'))
                .map(li => li.textContent.trim());
            addSection('Precauciones:', precaucionesItems, true);
        }

        // Guardar archivo
        const filename = 'albahaca-ficha.pdf';
        doc.save(filename);
    }
});
