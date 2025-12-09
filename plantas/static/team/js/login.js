function togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleIcon = document.querySelector('.toggle-password');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.classList.remove('fa-eye');
        toggleIcon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        toggleIcon.classList.remove('fa-eye-slash');
        toggleIcon.classList.add('fa-eye');
    }
}

function validateForm(event) {
    event.preventDefault(); // Previene el envío automático del formulario
    
    // Obtener los valores de los campos
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    // Validar que los campos no estén vacíos
    if (username.trim() === '') {
        alert('Por favor, ingresa tu nombre de usuario');
        return false;
    }
    
    if (password.trim() === '') {
        alert('Por favor, ingresa tu contraseña');
        return false;
    }

    // Validación básica de la contraseña (mínimo 6 caracteres)
    if (password.length < 6) {
        alert('La contraseña debe tener al menos 6 caracteres');
        return false;
    }

    // Si todas las validaciones pasan, redirigir al usuario
    window.location.href = '../interfaz/index.html';
    return false;
}