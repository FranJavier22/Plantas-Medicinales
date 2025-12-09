document.addEventListener('DOMContentLoaded', function() {
    // Variables
    const sections = document.querySelectorAll('.content-section');
    const navButtons = document.querySelectorAll('.nav-button');
    let activeSection = 'eucalipto';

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

    mostrarSeccion('eucalipto');

    // Animación para las tarjetas info-card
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

    // Añadir botón de descarga en sección eucalipto
    const mainSection = document.getElementById('eucalipto');
    if (mainSection) {
        const downloadBtn = document.createElement('button');
        downloadBtn.textContent = 'Descargar ficha';
        downloadBtn.style.margin = '1rem 0';
        downloadBtn.style.padding = '0.5rem 1rem';
        downloadBtn.style.backgroundColor = '#27a844';  // verde brillante
        downloadBtn.style.color = 'white';
        downloadBtn.style.border = 'none';
        downloadBtn.style.borderRadius = '5px';
        downloadBtn.style.cursor = 'pointer';
        downloadBtn.style.boxShadow = '0 4px 8px rgba(39, 168, 68, 0.4)';
        downloadBtn.style.transition = 'background-color 0.3s ease';

        // Efecto hover
        downloadBtn.addEventListener('mouseenter', () => {
            downloadBtn.style.backgroundColor = '#1e7b32';  // verde más oscuro
        });
        downloadBtn.addEventListener('mouseleave', () => {
            downloadBtn.style.backgroundColor = '#27a844';
        });

        mainSection.querySelector('.info-card').appendChild(downloadBtn);

        downloadBtn.addEventListener('click', () => {
            generatePDF();
        });
    }

    // Función para justificar texto línea por línea en jsPDF
    function textJustify(doc, text, x, y, maxWidth, lineHeight) {
        const lines = doc.splitTextToSize(text, maxWidth);
        lines.forEach((line, i) => {
            if (i < lines.length - 1) {
                justifyLine(doc, line, x, y, maxWidth);
            } else {
                // última línea sin justificar
                doc.text(line, x, y);
            }
            y += lineHeight;
        });
        return y;
    }

    // Justificar una línea excepto la última
    function justifyLine(doc, line, x, y, maxWidth) {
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

    // Función para generar el PDF tomando datos del HTML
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

        // Título principal
        doc.setFont('times', 'bold');
        doc.setFontSize(22);
        doc.setTextColor(27, 77, 46);
        doc.text('Ficha Técnica - Eucalipto', marginLeft, cursorY);
        cursorY += 20;

        // Nombre científico (negrita + cursiva + subrayado)
        const nombreCientificoElem = document.querySelector('#eucalipto .scientific-name p');
        if (nombreCientificoElem) {
            const ncText = nombreCientificoElem.textContent.replace('Nombre científico:', '').trim();
            doc.setFontSize(14);
            doc.setFont('times', 'bold');
            doc.text('Nombre científico:', marginLeft, cursorY);

            const nombreX = marginLeft + 55;
            doc.setFont('times', 'bolditalic');
            doc.text(ncText, nombreX, cursorY);

            const nombreWidth = doc.getTextWidth(ncText);
            doc.setLineWidth(0.5);
            doc.line(nombreX, cursorY + 1, nombreX + nombreWidth, cursorY + 1);

            cursorY += lineHeight;
        }

        // Nombres comunes (negrita + normal)
        const comunesElem = document.querySelector('#eucalipto .common-names p');
        if (comunesElem) {
            const comunesText = comunesElem.textContent.replace('Nombres comunes:', '').trim();
            doc.setFont('times', 'bold');
            doc.text('Nombres comunes:', marginLeft, cursorY);
            doc.setFont('times', 'normal');
            doc.text(comunesText, marginLeft + 55, cursorY);
            cursorY += lineHeight;
        }

        // Descripción (justificada)
        const descElem = document.querySelector('#eucalipto .description p');
        if (descElem) {
            const descText = descElem.textContent.trim();
            doc.setFont('times', 'bold');
            doc.text('Descripción:', marginLeft, cursorY);
            cursorY += lineHeight;
            doc.setFont('times', 'normal');
            const lines = doc.splitTextToSize(descText, usableWidth);
            checkAddPage(lines.length);
            cursorY = textJustify(doc, descText, marginLeft, cursorY, usableWidth, lineHeight);
        }

        // Variedades principales (listas sin justificar)
        const variedadesElem = document.querySelectorAll('#eucalipto .varieties ul li');
        if (variedadesElem.length) {
            checkAddPage(1);
            doc.setFont('times', 'bold');
            doc.text('Variedades principales:', marginLeft, cursorY);
            cursorY += lineHeight;
            doc.setFont('times', 'normal');
            checkAddPage(variedadesElem.length);
            variedadesElem.forEach(li => {
                const text = li.textContent.trim();
                doc.text(`• ${text}`, marginLeft + 5, cursorY);
                cursorY += lineHeight;
            });
        }

        // Cuidados (lista)
        const cuidadosElem = document.querySelectorAll('#cuidados .care-tips ul li');
        if (cuidadosElem.length) {
            checkAddPage(1);
            doc.setFont('times', 'bold');
            doc.text('Cuidados:', marginLeft, cursorY);
            cursorY += lineHeight;
            doc.setFont('times', 'normal');
            checkAddPage(cuidadosElem.length);
            cuidadosElem.forEach(li => {
                const text = li.textContent.trim();
                doc.text(`• ${text}`, marginLeft + 5, cursorY);
                cursorY += lineHeight;
            });
        }

        // Usos medicinales y prácticos (dos listas)
        const usosMedicinalesElem = document.querySelectorAll('#usos .medicinal ul li');
        const usosPracticosElem = document.querySelectorAll('#usos .practical ul li');
        if (usosMedicinalesElem.length || usosPracticosElem.length) {
            checkAddPage(1);
            doc.setFont('times', 'bold');
            doc.text('Usos medicinales:', marginLeft, cursorY);
            cursorY += lineHeight;
            doc.setFont('times', 'normal');
            usosMedicinalesElem.forEach(li => {
                checkAddPage(1);
                doc.text(`• ${li.textContent.trim()}`, marginLeft + 5, cursorY);
                cursorY += lineHeight;
            });

            cursorY += lineHeight / 2;
            checkAddPage(1);
            doc.setFont('times', 'bold');
            doc.text('Usos prácticos:', marginLeft, cursorY);
            cursorY += lineHeight;
            doc.setFont('times', 'normal');
            usosPracticosElem.forEach(li => {
                checkAddPage(1);
                doc.text(`• ${li.textContent.trim()}`, marginLeft + 5, cursorY);
                cursorY += lineHeight;
            });
        }

        // Precauciones (lista)
        const precaucionesElem = document.querySelectorAll('#precauciones .warnings ul li');
        if (precaucionesElem.length) {
            checkAddPage(1);
            doc.setFont('times', 'bold');
            doc.text('Precauciones:', marginLeft, cursorY);
            cursorY += lineHeight;
            doc.setFont('times', 'normal');
            checkAddPage(precaucionesElem.length);
            precaucionesElem.forEach(li => {
                doc.text(`• ${li.textContent.trim()}`, marginLeft + 5, cursorY);
                cursorY += lineHeight;
            });
        }

        doc.save('ficha-eucalipto.pdf');
    }
});
