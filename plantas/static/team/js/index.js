const favoritos = [];

    function agregarFavorito(boton) {
      const plantCard = boton.parentElement;
      const nombrePlanta = plantCard.getAttribute('data-nombre');
      const imgSrc = plantCard.querySelector('img').src;
      
      if (!favoritos.some(fav => fav.nombre === nombrePlanta)) {
        favoritos.push({ nombre: nombrePlanta, img: imgSrc });
        actualizarFavoritos();
      } else {
        alert(nombrePlanta + " ya se encuentra en favoritos.");
      }
    }

    function eliminarFavorito(nombre) {
      const index = favoritos.findIndex(fav => fav.nombre === nombre);
      if (index !== -1) {
        favoritos.splice(index, 1);
        actualizarFavoritos();
      }
    }

    function actualizarFavoritos() {
      const favoritesList = document.getElementById('favoritesList');
      favoritesList.innerHTML = '';
      
      if (favoritos.length === 0) {
        favoritesList.innerHTML = '<p>No hay favoritos.</p>';
      } else {
        const ul = document.createElement('ul');
        favoritos.forEach(plant => {
          const li = document.createElement('li');
          
          const infoDiv = document.createElement('div');
          infoDiv.style.display = 'flex';
          infoDiv.style.alignItems = 'center';
          infoDiv.style.gap = '10px';
          
          const img = document.createElement('img');
          img.src = plant.img;
          img.alt = plant.nombre;
          
          const span = document.createElement('span');
          span.textContent = plant.nombre;
          
          infoDiv.appendChild(img);
          infoDiv.appendChild(span);
          
          const delBtn = document.createElement('button');
          delBtn.textContent = 'Eliminar';
          delBtn.className = 'del-btn';
          delBtn.onclick = function() {
            eliminarFavorito(plant.nombre);
          };
          
          li.appendChild(infoDiv);
          li.appendChild(delBtn);
          ul.appendChild(li);
        });
        favoritesList.appendChild(ul);
      }
    }

    function filtrarPlantas() {
      const input = document.getElementById('searchInput').value.toLowerCase();
      const plantCards = document.querySelectorAll('.plant-card');
      
      plantCards.forEach(card => {
        const nombre = card.getAttribute('data-nombre').toLowerCase();
        card.style.display = nombre.includes(input) ? '' : 'none';
      });
    }

    document.addEventListener('DOMContentLoaded', function() {
      const hamburgerMenu = document.querySelector('.hamburger-menu');
      const hamburgerIcon = document.querySelector('.hamburger-icon');
      const sidebar = document.querySelector('.sidebar');
  
      hamburgerMenu.addEventListener('click', function() {
          hamburgerIcon.classList.toggle('active');
          sidebar.classList.toggle('active');
      });
  
      // Cerrar el sidebar cuando se hace clic fuera de él
      document.addEventListener('click', function(event) {
          const isClickInsideSidebar = sidebar.contains(event.target);
          const isClickOnHamburger = hamburgerMenu.contains(event.target);
  
          if (!isClickInsideSidebar && !isClickOnHamburger && sidebar.classList.contains('active')) {
              hamburgerIcon.classList.remove('active');
              sidebar.classList.remove('active');
          }
      });
  });
  

  