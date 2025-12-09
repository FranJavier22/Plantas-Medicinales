document.addEventListener('DOMContentLoaded', function() {
    // Variables
    const sections = document.querySelectorAll('.content-section');
    const navButtons = document.querySelectorAll('.nav-button');
    let activeSection = 'tepezcohuite';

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

    // Scroll animation for navbar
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

    mostrarSeccion('tepezcohuite');

    // Animation cards (optional)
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

    // Añadir botón Descargar ficha a la sección principal
    const mainSection = document.getElementById('tepezcohuite');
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

    // Función para generar PDF leyendo el contenido del HTML
    function generatePDF() {
        if (typeof window.jspdf === 'undefined') {
            alert('La librería jsPDF no está cargada.');
            return;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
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

        // Justificación sencilla (como en tu ejemplo)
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

        // Extraer y poner título
        const titulo = document.querySelector('.hero-content h1')?.textContent || 'Ficha Técnica';
        doc.setFont('times', 'bold');
        doc.setFontSize(22);
        doc.setTextColor(27, 77, 46);
        doc.text(`Ficha Técnica - ${titulo}`, marginLeft, cursorY);
        cursorY += 20;

        // Sección: Sobre la planta
        const sobre = document.getElementById('tepezcohuite');
        if (sobre) {
            const infoCard = sobre.querySelector('.info-card');

            // Nombre científico
            const nombreCientifico = infoCard.querySelector('.scientific-name em')?.textContent || '';
            doc.setFontSize(14);
            doc.setFont('times', 'bold');
            doc.text('Nombre científico:', marginLeft, cursorY);

            const nombreX = marginLeft + 55;
            doc.setFont('times', 'bolditalic');
            doc.text(nombreCientifico, nombreX, cursorY);

            const nombreWidth = doc.getTextWidth(nombreCientifico);
            doc.setLineWidth(0.5);
            doc.line(nombreX, cursorY + 1, nombreX + nombreWidth, cursorY + 1);

            cursorY += lineHeight;

            // Nombres comunes
            const comunes = infoCard.querySelector('.common-names p')?.textContent.replace('Nombres comunes:', '').trim() || '';
            doc.setFont('times', 'bold');
            doc.text('Nombres comunes:', marginLeft, cursorY);
            doc.setFont('times', 'normal');
            doc.text(comunes, marginLeft + 55, cursorY);
            cursorY += lineHeight;

            // Descripción (justificada)
            const desc = infoCard.querySelector('.description p')?.textContent || '';
            doc.setFont('times', 'bold');
            doc.text('Descripción:', marginLeft, cursorY);
            cursorY += lineHeight;
            doc.setFont('times', 'normal');
            const descLines = doc.splitTextToSize(desc, usableWidth);
            checkAddPage(descLines.length);
            textJustify(desc, marginLeft, cursorY, usableWidth, lineHeight);

            // Variedades principales (lista)
            const variedades = [...infoCard.querySelectorAll('.varieties ul li')].map(li => li.textContent.trim());
            checkAddPage(1);
            doc.setFont('times', 'bold');
            doc.text('Variedades principales:', marginLeft, cursorY);
            cursorY += lineHeight;
            doc.setFont('times', 'normal');
            checkAddPage(variedades.length);
            variedades.forEach(item => {
                doc.text(`• ${item}`, marginLeft + 5, cursorY);
                cursorY += lineHeight;
            });
        }

        // Sección: Cuidados
        const cuidados = document.getElementById('cuidados');
        if (cuidados) {
            const tips = [...cuidados.querySelectorAll('.care-tips ul li')].map(li => li.textContent.trim());
            checkAddPage(1);
            doc.setFont('times', 'bold');
            doc.text('Cuidados:', marginLeft, cursorY);
            cursorY += lineHeight;
            doc.setFont('times', 'normal');
            checkAddPage(tips.length);
            tips.forEach(item => {
                doc.text(`• ${item}`, marginLeft + 5, cursorY);
                cursorY += lineHeight;
            });
        }

        // Sección: Usos
        const usos = document.getElementById('usos');
        if (usos) {
            // Usos Ornamentales
            const usosOrnamentales = [...usos.querySelectorAll('.ornamental ul li')].map(li => li.textContent.trim());
            // Otros usos
            const otrosUsos = [...usos.querySelectorAll('.practical ul li')].map(li => li.textContent.trim());

            checkAddPage(1);
            doc.setFont('times', 'bold');
            doc.text('Usos Ornamentales:', marginLeft, cursorY);
            cursorY += lineHeight;
            doc.setFont('times', 'normal');
            checkAddPage(usosOrnamentales.length);
            usosOrnamentales.forEach(item => {
                doc.text(`• ${item}`, marginLeft + 5, cursorY);
                cursorY += lineHeight;
            });

            cursorY += lineHeight / 2;
            checkAddPage(1);
            doc.setFont('times', 'bold');
            doc.text('Otros Usos:', marginLeft, cursorY);
            cursorY += lineHeight;
            doc.setFont('times', 'normal');
            checkAddPage(otrosUsos.length);
            otrosUsos.forEach(item => {
                doc.text(`• ${item}`, marginLeft + 5, cursorY);
                cursorY += lineHeight;
            });
        }

        // Sección: Precauciones
        const precauciones = document.getElementById('precauciones');
        if (precauciones) {
            const warnings = [...precauciones.querySelectorAll('.warnings ul li')].map(li => li.textContent.trim());
            checkAddPage(1);
            doc.setFont('times', 'bold');
            doc.text('Precauciones:', marginLeft, cursorY);
            cursorY += lineHeight;
            doc.setFont('times', 'normal');
            checkAddPage(warnings.length);
            warnings.forEach(item => {
                doc.text(`• ${item}`, marginLeft + 5, cursorY);
                cursorY += lineHeight;
            });
        }

        // Guardar PDF
        doc.save(`ficha-${titulo.toLowerCase().replace(/\s+/g, '-')}.pdf`);
    }
});