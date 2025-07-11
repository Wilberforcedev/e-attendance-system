document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const loginMessage = document.getElementById('loginMessage');

    // Simple hardcoded credentials for demonstration
    const VALID_USERNAME = 'intern';
    const VALID_PASSWORD = 'password123';

    loginForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const username = loginForm.username.value;
        const password = loginForm.password.value;

        if (username === VALID_USERNAME && password === VALID_PASSWORD) {
            // Store a simple "logged_in" flag in session storage
            // Session storage clears when the browser tab is closed, which is good for login sessions.
            sessionStorage.setItem('loggedIn', 'true');
            window.location.href = 'attendance.html'; // Redirect to attendance page
        } else {
            loginMessage.textContent = 'Invalid username or password.';
            loginMessage.style.display = 'block';
        }
    });
});