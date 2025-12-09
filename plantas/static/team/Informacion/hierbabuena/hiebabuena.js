document.addEventListener('DOMContentLoaded', function () {
    // Variables
    const sections = document.querySelectorAll('.content-section');
    const navButtons = document.querySelectorAll('.nav-button');
    let activeSection = 'hierbabuena';

    // Función para mostrar sección
    window.mostrarSeccion = function (seccionId) {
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

    // Scroll animation
    window.addEventListener('scroll', function () {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.backgroundColor = 'var(--white)';
            navbar.style.boxShadow = 'var(--shadow)';
        }
    });

    // Inicializar
    mostrarSeccion('hierbabuena');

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

    // Añadir botón de descarga en sección hierbabuena
    const mainSection = document.getElementById('hierbabuena');
    if (mainSection) {
        const downloadBtn = document.createElement('button');
        downloadBtn.textContent = 'Descargar ficha';
        downloadBtn.style.margin = '1rem 0';
        downloadBtn.style.padding = '0.5rem 1rem';
        downloadBtn.style.backgroundColor = '#1b4d2e';
        downloadBtn.style.color = 'white';
        downloadBtn.style.border = 'none';
        downloadBtn.style.borderRadius = '5px';
        downloadBtn.style.cursor = 'pointer';
        downloadBtn.style.fontWeight = 'bold';
        downloadBtn.style.transition = 'background-color 0.3s ease';

        downloadBtn.addEventListener('mouseenter', () => {
            downloadBtn.style.backgroundColor = '#145224';
        });
        downloadBtn.addEventListener('mouseleave', () => {
            downloadBtn.style.backgroundColor = '#1b4d2e';
        });

        mainSection.querySelector('.info-card').appendChild(downloadBtn);

        downloadBtn.addEventListener('click', () => {
            generatePDF();
        });
    }

    // PDF helpers
    function textJustify(doc, text, x, y, maxWidth, lineHeight) {
        const lines = doc.splitTextToSize(text, maxWidth);
        lines.forEach((line, i) => {
            if (i < lines.length - 1) {
                justifyLine(doc, line, x, y, maxWidth);
            } else {
                doc.text(line, x, y);
            }
            y += lineHeight;
        });
        return y;
    }

    function justifyLine(doc, line, x, y, maxWidth) {
        const words = line.trim().split(/\s+/);
        if (words.length === 1) {
            doc.text(line, x, y);
            return;
        }
        const textWithoutSpaces = words.join('');
        const textWidth = doc.getTextWidth(textWithoutSpaces);
        const spaceWidth = (maxWidth - textWidth) / (words.length - 1);
        let cursorX = x;
        words.forEach(word => {
            doc.text(word, cursorX, y);
            cursorX += doc.getTextWidth(word) + spaceWidth;
        });
    }

    // PDF generator
    function generatePDF() {
        if (typeof window.jspdf === 'undefined') {
            alert('La librería jsPDF no está cargada.');
            return;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        const marginLeft = 20;
        const marginRight = 20;
        const usableWidth = doc.internal.pageSize.getWidth() - marginLeft - marginRight;
        const lineHeight = 7;
        const pageHeight = doc.internal.pageSize.getHeight();
        let cursorY = 20;

        function checkAddPage(linesNeeded) {
            if (cursorY + linesNeeded * lineHeight > pageHeight - 20) {
                doc.addPage();
                cursorY = 20;
            }
        }

        // Título
        doc.setFont('times', 'bold');
        doc.setFontSize(22);
        doc.setTextColor(27, 77, 46);
        doc.text('Ficha Técnica - Hierbabuena', marginLeft, cursorY);
        cursorY += 20;

        // Nombre científico
        const ncElem = document.querySelector('#hierbabuena .scientific-name p');
        if (ncElem) {
            const text = ncElem.textContent.replace('Nombre científico:', '').trim();
            doc.setFontSize(14);
            doc.setFont('times', 'bold');
            doc.text('Nombre científico:', marginLeft, cursorY);

            const nombreX = marginLeft + 55;
            doc.setFont('times', 'bolditalic');
            doc.text(text, nombreX, cursorY);
            doc.line(nombreX, cursorY + 1, nombreX + doc.getTextWidth(text), cursorY + 1);
            cursorY += lineHeight;
        }

        // Nombres comunes
        const comunesElem = document.querySelector('#hierbabuena .common-names p');
        if (comunesElem) {
            const text = comunesElem.textContent.replace('Nombres comunes:', '').trim();
            doc.setFont('times', 'bold');
            doc.text('Nombres comunes:', marginLeft, cursorY);
            doc.setFont('times', 'normal');
            doc.text(text, marginLeft + 55, cursorY);
            cursorY += lineHeight;
        }

        // Descripción
        const descElem = document.querySelector('#hierbabuena .description p');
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

        // Variedades
        const variedadesElem = document.querySelectorAll('#hierbabuena .varieties ul li');
        if (variedadesElem.length) {
            checkAddPage(1);
            doc.setFont('times', 'bold');
            doc.text('Variedades principales:', marginLeft, cursorY);
            cursorY += lineHeight;
            doc.setFont('times', 'normal');
            variedadesElem.forEach(li => {
                checkAddPage(1);
                doc.text(`• ${li.textContent.trim()}`, marginLeft + 5, cursorY);
                cursorY += lineHeight;
            });
        }

        // Cuidados
        const cuidadosElem = document.querySelectorAll('#cuidados .care-tips ul li');
        if (cuidadosElem.length) {
            checkAddPage(1);
            doc.setFont('times', 'bold');
            doc.text('Cuidados:', marginLeft, cursorY);
            cursorY += lineHeight;
            doc.setFont('times', 'normal');
            cuidadosElem.forEach(li => {
                checkAddPage(1);
                doc.text(`• ${li.textContent.trim()}`, marginLeft + 5, cursorY);
                cursorY += lineHeight;
            });
        }

        // Usos
        const usosCulElem = document.querySelectorAll('#usos .culinary ul li');
        const usosMedElem = document.querySelectorAll('#usos .medicinal ul li');
        if (usosCulElem.length || usosMedElem.length) {
            checkAddPage(1);
            doc.setFont('times', 'bold');
            doc.text('Usos culinarios:', marginLeft, cursorY);
            cursorY += lineHeight;
            doc.setFont('times', 'normal');
            usosCulElem.forEach(li => {
                checkAddPage(1);
                doc.text(`• ${li.textContent.trim()}`, marginLeft + 5, cursorY);
                cursorY += lineHeight;
            });

            checkAddPage(1);
            doc.setFont('times', 'bold');
            doc.text('Usos medicinales:', marginLeft, cursorY);
            cursorY += lineHeight;
            doc.setFont('times', 'normal');
            usosMedElem.forEach(li => {
                checkAddPage(1);
                doc.text(`• ${li.textContent.trim()}`, marginLeft + 5, cursorY);
                cursorY += lineHeight;
            });
        }

        // Precauciones
        const precaucionesElem = document.querySelectorAll('#precauciones .warnings ul li');
        if (precaucionesElem.length) {
            checkAddPage(1);
            doc.setFont('times', 'bold');
            doc.text('Precauciones:', marginLeft, cursorY);
            cursorY += lineHeight;
            doc.setFont('times', 'normal');
            precaucionesElem.forEach(li => {
                checkAddPage(1);
                doc.text(`• ${li.textContent.trim()}`, marginLeft + 5, cursorY);
                cursorY += lineHeight;
            });
        }

        doc.save('ficha-hierbabuena.pdf');
    }
});
