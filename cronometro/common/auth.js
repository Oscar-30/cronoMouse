const API_URL = 'http://localhost:3000/api';

// Validation Logic
function validatePassword(password) {
    const minLength = 5;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasNumber = /\d/.test(password);

    if (password.length < minLength) return `La contraseña debe tener al menos ${minLength} caracteres.`;
    if (!hasUpperCase) return 'La contraseña debe tener al menos una letra mayúscula.';
    if (!hasNumber) return 'La contraseña debe tener al menos un número.';
    return null;
}

// Toggle Visibility Support
function togglePasswordVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    const icon = btn.querySelector('svg');
    
    if (input.type === 'password') {
        input.type = 'text';
        // Change to "Slash Eye" icon (Hidden)
        icon.innerHTML = '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>';
    } else {
        input.type = 'password';
        // Change back to "Eye" icon (Visible)
        icon.innerHTML = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>';
    }
}

// Handle Registration
async function handleRegister(event) {
    event.preventDefault();
    
    const username = document.getElementById('regUsername').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    const errorMsg = document.getElementById('registerError');
    const successMsg = document.getElementById('registerSuccess');
    
    // Reset messages
    errorMsg.style.display = 'none';
    successMsg.style.display = 'none';
    
    // Validate rules
    const validationError = validatePassword(password);
    if (validationError) {
        errorMsg.innerText = validationError;
        errorMsg.style.display = 'block';
        return;
    }

    if (password !== confirmPassword) {
        errorMsg.innerText = 'Las contraseñas no coinciden';
        errorMsg.style.display = 'block';
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            successMsg.innerText = 'Cuenta creada con éxito. Redirigiendo al login...';
            successMsg.style.display = 'block';
            setTimeout(() => {
                toggleForms(); // Switch to login view
            }, 1500);
        } else {
            errorMsg.innerText = data.error || 'Error en el registro';
            errorMsg.style.display = 'block';
        }
    } catch (error) {
        console.error('Error:', error);
        errorMsg.innerText = 'Error de conexión con el servidor';
        errorMsg.style.display = 'block';
    }
}

// Handle Login
async function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    const errorMsg = document.getElementById('loginError');
    
    errorMsg.style.display = 'none';
    
    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Store user info in localStorage
            localStorage.setItem('cronoMouseUser', JSON.stringify(data.user));
            window.location.href = 'index.html';
        } else {
            errorMsg.innerText = data.error || 'Credenciales inválidas';
            errorMsg.style.display = 'block';
        }
    } catch (error) {
        console.error('Error:', error);
        errorMsg.innerText = 'Error de conexión con el servidor';
        errorMsg.style.display = 'block';
    }
}

// Check auth status on page load (for index.html mainly)
function checkAuthStatus() {
    const userStr = localStorage.getItem('cronoMouseUser');
    const authContainer = document.getElementById('auth-status');
    
    if (userStr && authContainer) {
        const user = JSON.parse(userStr);
        authContainer.innerHTML = `
            <div style="margin-bottom: 20px; font-size: 18px; color: var(--pk-text-main);">
                Hola, <strong>${user.username}</strong>
            </div>
            <button class="btn" onclick="logout()" style="background-color: #ef4444; color: white; border: none; margin-bottom: 20px; font-size: 14px; padding: 10px 20px;">
                Cerrar Sesión
            </button>
        `;
    } else if (authContainer) {
        authContainer.innerHTML = `
            <button class="btn" onclick="location.href='auth.html'" style="background-color: var(--pk-primary); color: white; border: none; margin-bottom: 20px;">
                Iniciar Sesión / Registrarse
            </button>
        `;
    }
}

function logout() {
    localStorage.removeItem('cronoMouseUser');
    window.location.reload();
}

// Auto-run status check if element exists
document.addEventListener('DOMContentLoaded', () => {
    checkAuthStatus();
});
