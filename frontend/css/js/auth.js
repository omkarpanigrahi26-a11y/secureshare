// Authentication Module

function handleLogin(email, password) {
    const users = JSON.parse(localStorage.getItem('secureShareUsers') || '{}');
    
    if (!users[email]) {
        showToast('User not found. Please sign up first.', 'error');
        return;
    }
    
    if (users[email].password !== password) {
        showToast('Incorrect password. Please try again.', 'error');
        return;
    }
    
    // Login successful
    appState.currentUser = {
        id: users[email].id,
        username: users[email].username,
        email: email,
        joinedDate: users[email].joinedDate
    };
    
    localStorage.setItem('secureShareUser', JSON.stringify(appState.currentUser));
    
    showToast('Login successful!', 'success');
    
    setTimeout(() => {
        document.getElementById('login-page').classList.remove('active');
        document.getElementById('app-pages').classList.add('active');
        showPage('home');
        initTiltEffects();
    }, 500);
}

function handleSignup(username, email, password) {
    const users = JSON.parse(localStorage.getItem('secureShareUsers') || '{}');
    
    if (users[email]) {
        showToast('User with this email already exists. Please login.', 'error');
        return;
    }
    
    // Create new user
    const newUser = {
        id: Date.now().toString(),
        username: username,
        email: email,
        password: password,
        joinedDate: new Date().toISOString()
    };
    
    users[email] = newUser;
    localStorage.setItem('secureShareUsers', JSON.stringify(users));
    
    // Auto login after signup
    appState.currentUser = {
        id: newUser.id,
        username: username,
        email: email,
        joinedDate: newUser.joinedDate
    };
    
    localStorage.setItem('secureShareUser', JSON.stringify(appState.currentUser));
    
    showToast('Account created successfully!', 'success');
    
    setTimeout(() => {
        document.getElementById('login-page').classList.remove('active');
        document.getElementById('app-pages').classList.add('active');
        showPage('home');
        initTiltEffects();
    }, 500);
}

function handleLogout() {
    Swal.fire({
        title: 'Log Out?',
        text: 'Are you sure you want to log out?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Yes, log out',
        cancelButtonText: 'Cancel'
    }).then((result) => {
        if (result.isConfirmed) {
            appState.currentUser = null;
            localStorage.removeItem('secureShareUser');
            document.getElementById('app-pages').classList.remove('active');
            document.getElementById('login-page').classList.add('active');
            showToast('Logged out successfully', 'info');
        }
    });
}

function checkPasswordStrength(password) {
    let strength = 0;
    const meter = document.getElementById('password-strength-meter');
    const text = document.getElementById('password-strength-text');
    
    if (!meter || !text) return;
    
    if (password.length >= 8) strength++;
    if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength++;
    if (password.match(/\d/)) strength++;
    if (password.match(/[^a-zA-Z\d]/)) strength++;
    
    meter.className = 'strength-meter';
    
    if (password.length === 0) {
        meter.style.width = '0%';
        text.textContent = '';
        return;
    }
    
    if (strength < 2) {
        meter.style.width = '25%';
        meter.classList.add('strength-weak');
        text.textContent = 'Weak password';
        text.style.color = '#ef4444';
    } else if (strength < 4) {
        meter.style.width = '50%';
        meter.classList.add('strength-medium');
        text.textContent = 'Medium password';
        text.style.color = '#f59e0b';
    } else {
        meter.style.width = '100%';
        meter.classList.add('strength-strong');
        text.textContent = 'Strong password';
        text.style.color = '#22c55e';
    }
}

// Setup auth event listeners
function setupAuthEventListeners() {
    // Login/Signup form toggle
    document.getElementById('show-signup').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('login-form-container').classList.add('hidden');
        document.getElementById('signup-form-container').classList.remove('hidden');
    });
    
    document.getElementById('show-login').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('signup-form-container').classList.add('hidden');
        document.getElementById('login-form-container').classList.remove('hidden');
    });
    
    // Password strength checker
    const passwordInput = document.getElementById('signup-password');
    if (passwordInput) {
        passwordInput.addEventListener('input', (e) => {
            checkPasswordStrength(e.target.value);
        });
    }
}