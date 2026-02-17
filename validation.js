// Validation Utility Functions

const Validation = {
    // Email validation
    validateEmail: function(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (!email || email.trim() === '') {
            return { valid: false, error: 'Email is required' };
        }
        
        if (!emailRegex.test(email)) {
            return { valid: false, error: 'Please enter a valid email address' };
        }
        
        return { valid: true };
    },

    // Password validation
    validatePassword: function(password) {
        if (!password || password.length === 0) {
            return { valid: false, error: 'Password is required' };
        }
        
        if (password.length < 8) {
            return { valid: false, error: 'Password must be at least 8 characters' };
        }
        
        const hasUpper = /[A-Z]/.test(password);
        const hasLower = /[a-z]/.test(password);
        const hasNumber = /[0-9]/.test(password);
        const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
        
        if (!(hasUpper && hasLower && hasNumber && hasSpecial)) {
            return { 
                valid: false, 
                error: 'Password must contain uppercase, lowercase, number, and special character' 
            };
        }
        
        return { valid: true };
    },

    // Password strength calculator
    getPasswordStrength: function(password) {
        if (!password) return { strength: 'none', score: 0 };
        
        let score = 0;
        
        // Length check
        if (password.length >= 8) score++;
        if (password.length >= 12) score++;
        
        // Character variety
        if (/[a-z]/.test(password)) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++;
        
        if (score <= 2) return { strength: 'weak', score };
        if (score <= 4) return { strength: 'medium', score };
        return { strength: 'strong', score };
    },

    // Username validation
    validateUsername: function(username) {
        if (!username || username.trim() === '') {
            return { valid: false, error: 'Username is required' };
        }
        
        if (username.length < 3) {
            return { valid: false, error: 'Username must be at least 3 characters' };
        }
        
        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            return { valid: false, error: 'Username can only contain letters, numbers, and underscores' };
        }
        
        return { valid: true };
    },

    // Confirm password validation
    validateConfirmPassword: function(password, confirmPassword) {
        if (!confirmPassword || confirmPassword.trim() === '') {
            return { valid: false, error: 'Please confirm your password' };
        }
        
        if (password !== confirmPassword) {
            return { valid: false, error: 'Passwords do not match' };
        }
        
        return { valid: true };
    },

    // OTP validation
    validateOTP: function(otp) {
        if (!otp || otp.trim() === '') {
            return { valid: false, error: 'Please enter the OTP' };
        }
        
        if (!/^\d{6}$/.test(otp)) {
            return { valid: false, error: 'OTP must be 6 digits' };
        }
        
        return { valid: true };
    }
};

// UI Helper Functions
const UI = {
    // Show error message
    showError: function(elementId, message) {
        const errorElement = document.getElementById(elementId);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
        
        // Add error class to input
        const inputId = elementId.replace('-error', '');
        const inputElement = document.getElementById(inputId);
        if (inputElement) {
            inputElement.classList.add('error');
            inputElement.classList.remove('success');
        }
    },

    // Clear error message
    clearError: function(elementId) {
        const errorElement = document.getElementById(elementId);
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.style.display = 'none';
        }
        
        // Remove error class from input
        const inputId = elementId.replace('-error', '');
        const inputElement = document.getElementById(inputId);
        if (inputElement) {
            inputElement.classList.remove('error');
        }
    },

    // Show success state
    showSuccess: function(elementId, message) {
        const successElement = document.getElementById(elementId + '-success');
        if (successElement) {
            successElement.textContent = message;
            successElement.style.display = 'block';
        }
        
        const inputElement = document.getElementById(elementId);
        if (inputElement) {
            inputElement.classList.add('success');
            inputElement.classList.remove('error');
        }
    },

    // Show toast notification
    showToast: function(message, type = 'info', duration = 4000) {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };

        const titles = {
            success: 'Success',
            error: 'Error',
            warning: 'Warning',
            info: 'Info'
        };

        toast.innerHTML = `
            <div class="toast-icon">${icons[type]}</div>
            <div class="toast-content">
                <div class="toast-title">${titles[type]}</div>
                <div class="toast-message">${message}</div>
            </div>
            <div class="toast-close">×</div>
        `;

        container.appendChild(toast);

        // Close button
        toast.querySelector('.toast-close').addEventListener('click', () => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        });

        // Auto remove
        setTimeout(() => {
            if (toast.parentElement) {
                toast.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => toast.remove(), 300);
            }
        }, duration);
    },

    // Show/hide loading spinner in button
    setButtonLoading: function(buttonId, loading) {
        const button = document.getElementById(buttonId);
        if (!button) return;

        const text = button.querySelector('.btn-text');
        const spinner = button.querySelector('.btn-spinner');

        if (loading) {
            button.disabled = true;
            if (text) text.style.display = 'none';
            if (spinner) spinner.style.display = 'flex';
        } else {
            button.disabled = false;
            if (text) text.style.display = 'block';
            if (spinner) spinner.style.display = 'none';
        }
    },

    // Open modal
    openModal: function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
        }
    },

    // Close modal
    closeModal: function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
        }
    }
};

// Mock Database (Simulating backend with localStorage persistence)
const MockDB = {
    // Initialize default users if not exists
    init: function() {
        const storedUsers = localStorage.getItem('inventra_users');
        if (!storedUsers) {
            // Set default users
            const defaultUsers = [
                {
                    id: 1,
                    username: 'admin',
                    email: 'admin@inventra.com',
                    password: 'admin123',
                    role: 'admin'
                },
                {
                    id: 2,
                    username: 'john',
                    email: 'john@inventra.com',
                    password: 'user123',
                    role: 'user'
                }
            ];
            localStorage.setItem('inventra_users', JSON.stringify(defaultUsers));
        }
    },

    // Get all users
    getUsers: function() {
        this.init();
        const users = localStorage.getItem('inventra_users');
        return users ? JSON.parse(users) : [];
    },

    // Save users
    saveUsers: function(users) {
        localStorage.setItem('inventra_users', JSON.stringify(users));
    },

    // Check if email exists
    emailExists: function(email) {
        const users = this.getUsers();
        return users.some(user => user.email.toLowerCase() === email.toLowerCase());
    },

    // Check if username exists
    usernameExists: function(username) {
        const users = this.getUsers();
        return users.some(user => user.username.toLowerCase() === username.toLowerCase());
    },

    // Validate login credentials
    validateLogin: function(email, password) {
        const users = this.getUsers();
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        
        if (!user) {
            return { success: false, error: 'Invalid email or password' };
        }
        
        if (user.password !== password) {
            return { success: false, error: 'Invalid email or password' };
        }
        
        return { success: true, user: { ...user, password: undefined } };
    },

    // Register new user
    register: function(userData) {
        const users = this.getUsers();
        
        if (this.emailExists(userData.email)) {
            return { success: false, error: 'An account with this email already exists' };
        }
        
        if (this.usernameExists(userData.username)) {
            return { success: false, error: 'This username is already taken' };
        }

        const newUser = {
            id: users.length + 1,
            ...userData
        };

        users.push(newUser);
        this.saveUsers(users);
        
        console.log('User registered successfully:', { ...newUser, password: '***' });
        console.log('All users:', users.map(u => ({ ...u, password: '***' })));
        
        return { success: true, user: { ...newUser, password: undefined } };
    },

    // Generate and store OTP (simulated)
    otpStore: {},
    
    generateOTP: function(email) {
        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Store with expiry (5 minutes)
        this.otpStore[email] = {
            otp: otp,
            expiry: Date.now() + 5 * 60 * 1000,
            attempts: 0
        };
        
        console.log(`OTP for ${email}: ${otp}`); // For demo purposes
        return otp;
    },

    verifyOTP: function(email, otp) {
        const stored = this.otpStore[email];
        
        if (!stored) {
            return { success: false, error: 'No OTP found. Please request a new one.' };
        }
        
        if (Date.now() > stored.expiry) {
            delete this.otpStore[email];
            return { success: false, error: 'OTP has expired. Please request a new one.' };
        }
        
        stored.attempts++;
        
        if (stored.attempts > 3) {
            delete this.otpStore[email];
            return { success: false, error: 'Too many incorrect attempts. Please request a new OTP.' };
        }
        
        if (stored.otp !== otp) {
            return { 
                success: false, 
                error: `Invalid OTP. ${4 - stored.attempts} attempts remaining.` 
            };
        }
        
        delete this.otpStore[email];
        return { success: true };
    }
};

// Initialize database on load
MockDB.init();

// Session Management
const Session = {
    // Save user session
    login: function(user) {
        localStorage.setItem('inventra_user', JSON.stringify(user));
        localStorage.setItem('inventra_logged_in', 'true');
    },

    // Get current user
    getUser: function() {
        const userStr = localStorage.getItem('inventra_user');
        return userStr ? JSON.parse(userStr) : null;
    },

    // Check if logged in
    isLoggedIn: function() {
        return localStorage.getItem('inventra_logged_in') === 'true';
    },

    // Logout
    logout: function() {
        localStorage.removeItem('inventra_user');
        localStorage.removeItem('inventra_logged_in');
        window.location.href = 'login.html';
    },

    // Require authentication
    requireAuth: function() {
        if (!this.isLoggedIn()) {
            window.location.href = 'login.html';
        }
        return this.getUser();
    }
};
