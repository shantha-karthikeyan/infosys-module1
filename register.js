// Register Page JavaScript with Error Handling

document.addEventListener('DOMContentLoaded', function() {
    // Check if already logged in
    if (Session.isLoggedIn()) {
        const user = Session.getUser();
        window.location.href = user.role === 'admin' ? 'admin-dashboard.html' : 'user-dashboard.html';
        return;
    }

    const registerForm = document.getElementById('registerForm');
    const usernameInput = document.getElementById('username');
    const emailInput = document.getElementById('reg-email');
    const passwordInput = document.getElementById('reg-password');
    const confirmPasswordInput = document.getElementById('confirm-password');

    // Username validation with debounce
    let usernameCheckTimeout;
    usernameInput.addEventListener('input', function() {
        clearTimeout(usernameCheckTimeout);
        UI.clearError('username-error');
        const successElement = document.getElementById('username-success');
        if (successElement) successElement.textContent = '';

        const username = this.value.trim();
        
        if (!username) return;

        // Basic validation first
        const validation = Validation.validateUsername(username);
        if (!validation.valid) {
            UI.showError('username-error', validation.error);
            return;
        }

        // Check if username is taken (with debounce)
        usernameCheckTimeout = setTimeout(() => {
            if (MockDB.usernameExists(username)) {
                UI.showError('username-error', 'This username is already taken');
            } else {
                UI.clearError('username-error');
                UI.showSuccess('username', '✓ Username available');
            }
        }, 500);
    });

    // Email validation
    emailInput.addEventListener('blur', function() {
        const email = this.value.trim();
        const validation = Validation.validateEmail(email);
        
        if (!validation.valid) {
            UI.showError('reg-email-error', validation.error);
            return;
        }

        // Check if email already exists
        if (MockDB.emailExists(email)) {
            UI.showError('reg-email-error', 'An account with this email already exists. Please login.');
        } else {
            UI.clearError('reg-email-error');
        }
    });

    emailInput.addEventListener('input', function() {
        UI.clearError('reg-email-error');
    });

    // Password validation
    passwordInput.addEventListener('input', function() {
        UI.clearError('reg-password-error');

        // Also validate confirm password if it has a value
        if (confirmPasswordInput.value) {
            validateConfirmPasswordField();
        }
    });

    // Confirm password validation
    function validateConfirmPasswordField() {
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        const validation = Validation.validateConfirmPassword(password, confirmPassword);
        if (!validation.valid) {
            UI.showError('confirm-password-error', validation.error);
        } else {
            UI.clearError('confirm-password-error');
        }
    }

    confirmPasswordInput.addEventListener('input', function() {
        UI.clearError('confirm-password-error');
        if (this.value) {
            validateConfirmPasswordField();
        }
    });

    confirmPasswordInput.addEventListener('blur', validateConfirmPasswordField);

    // Form submission
    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        // Clear all errors
        UI.clearError('username-error');
        UI.clearError('reg-email-error');
        UI.clearError('reg-password-error');
        UI.clearError('confirm-password-error');
        UI.clearError('role-error');

        // Get form values
        const username = usernameInput.value.trim();
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;
        const role = document.querySelector('input[name="role"]:checked')?.value;

        let hasError = false;

        // Validate all fields
        const usernameValidation = Validation.validateUsername(username);
        if (!usernameValidation.valid) {
            UI.showError('username-error', usernameValidation.error);
            hasError = true;
        } else if (MockDB.usernameExists(username)) {
            UI.showError('username-error', 'This username is already taken');
            hasError = true;
        }

        const emailValidation = Validation.validateEmail(email);
        if (!emailValidation.valid) {
            UI.showError('reg-email-error', emailValidation.error);
            hasError = true;
        } else if (MockDB.emailExists(email)) {
            UI.showError('reg-email-error', 'An account with this email already exists');
            hasError = true;
        }

        const passwordValidation = Validation.validatePassword(password);
        if (!passwordValidation.valid) {
            UI.showError('reg-password-error', passwordValidation.error);
            hasError = true;
        }

        const confirmPasswordValidation = Validation.validateConfirmPassword(password, confirmPassword);
        if (!confirmPasswordValidation.valid) {
            UI.showError('confirm-password-error', confirmPasswordValidation.error);
            hasError = true;
        }

        if (!role) {
            UI.showError('role-error', 'Please select your role');
            hasError = true;
        }

        if (hasError) {
            UI.showToast('Please correct the errors before submitting', 'error');
            return;
        }

        // Show loading state
        UI.setButtonLoading('registerBtn', true);

        // Simulate API call
        setTimeout(() => {
            try {
                const result = MockDB.register({
                    username,
                    email,
                    password,
                    role
                });

                if (!result.success) {
                    UI.setButtonLoading('registerBtn', false);
                    UI.showToast(result.error, 'error');
                    
                    // Show specific error on relevant field
                    if (result.error.includes('email')) {
                        UI.showError('reg-email-error', result.error);
                    } else if (result.error.includes('username')) {
                        UI.showError('username-error', result.error);
                    }
                } else {
                    // Registration successful
                    // Clear any existing login attempts so user can login immediately
                    localStorage.setItem('login_attempts', '0');
                    localStorage.removeItem('last_attempt_time');
                    
                    UI.showToast('Account created successfully! Redirecting to login...', 'success');
                    
                    // Redirect to login page after 2 seconds
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 2000);
                }
            } catch (error) {
                UI.setButtonLoading('registerBtn', false);
                UI.showToast('Registration failed. Please try again.', 'error');
                console.error('Registration error:', error);
            }
        }, 1500); // Simulate network delay
    });
});
