// Login Page JavaScript with Error Handling

document.addEventListener('DOMContentLoaded', function() {
    // Check if already logged in
    if (Session.isLoggedIn()) {
        const user = Session.getUser();
        window.location.href = user.role === 'admin' ? 'admin-dashboard.html' : 'user-dashboard.html';
        return;
    }

    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const forgotPasswordLink = document.getElementById('forgot-password');
    
    // Login attempt tracking
    let loginAttempts = parseInt(localStorage.getItem('login_attempts') || '0');
    let lastAttemptTime = parseInt(localStorage.getItem('last_attempt_time') || '0');

    // Check if account is temporarily locked
    function checkAccountLock() {
        const now = Date.now();
        const lockDuration = 15 * 60 * 1000; // 15 minutes

        if (loginAttempts >= 5 && (now - lastAttemptTime) < lockDuration) {
            const remainingTime = Math.ceil((lockDuration - (now - lastAttemptTime)) / 60000);
            UI.showToast(`Too many failed login attempts. Please try again in ${remainingTime} minutes.`, 'error', 6000);
            return true;
        } else if (loginAttempts >= 5) {
            // Reset after lock duration
            loginAttempts = 0;
            localStorage.setItem('login_attempts', '0');
        }
        
        return false;
    }

    // Real-time email validation
    emailInput.addEventListener('blur', function() {
        const validation = Validation.validateEmail(this.value);
        if (!validation.valid) {
            UI.showError('email-error', validation.error);
        } else {
            UI.clearError('email-error');
        }
    });

    emailInput.addEventListener('input', function() {
        UI.clearError('email-error');
    });

    // Real-time password validation
    passwordInput.addEventListener('input', function() {
        UI.clearError('password-error');
    });

    // Form submission
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Check if account is locked
        if (checkAccountLock()) {
            return;
        }

        // Clear previous errors
        UI.clearError('email-error');
        UI.clearError('password-error');

        // Get form values
        const email = emailInput.value.trim();
        const password = passwordInput.value;

        // Validate inputs
        let hasError = false;

        const emailValidation = Validation.validateEmail(email);
        if (!emailValidation.valid) {
            UI.showError('email-error', emailValidation.error);
            hasError = true;
        }

        if (!password) {
            UI.showError('password-error', 'Password is required');
            hasError = true;
        }

        if (hasError) return;

        // Show loading state
        UI.setButtonLoading('loginBtn', true);

        // Simulate API call delay
        setTimeout(() => {
            try {
                // Attempt login
                const result = MockDB.validateLogin(email, password);

                if (!result.success) {
                    // Login failed
                    loginAttempts++;
                    localStorage.setItem('login_attempts', loginAttempts.toString());
                    localStorage.setItem('last_attempt_time', Date.now().toString());

                    UI.setButtonLoading('loginBtn', false);
                    UI.showToast(result.error, 'error');
                    UI.showError('password-error', result.error);

                    // Warn about remaining attempts
                    if (loginAttempts >= 3 && loginAttempts < 5) {
                        UI.showToast(`Warning: ${5 - loginAttempts} attempts remaining before account lock`, 'warning', 5000);
                    }
                } else {
                    // Login successful - RESET login attempts
                    loginAttempts = 0;
                    localStorage.setItem('login_attempts', '0');
                    localStorage.removeItem('last_attempt_time');

                    // Save session
                    Session.login(result.user);

                    UI.showToast('Login successful! Redirecting...', 'success');
                    
                    // Redirect based on role
                    setTimeout(() => {
                        if (result.user.role === 'admin') {
                            window.location.href = 'admin-dashboard.html';
                        } else {
                            window.location.href = 'user-dashboard.html';
                        }
                    }, 1000);
                }
            } catch (error) {
                UI.setButtonLoading('loginBtn', false);
                UI.showToast('An unexpected error occurred. Please try again.', 'error');
                console.error('Login error:', error);
            }
        }, 1000); // Simulate network delay
    });

    // Forgot Password Modal
    const forgotPasswordModal = document.getElementById('forgotPasswordModal');
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    const resetEmailInput = document.getElementById('reset-email');
    
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', function(e) {
            e.preventDefault();
            UI.openModal('forgotPasswordModal');
            resetEmailInput.value = '';
            UI.clearError('reset-email-error');
        });
    }

    // Modal close handlers
    document.querySelectorAll('.modal-close, .modal-close-link').forEach(closeBtn => {
        closeBtn.addEventListener('click', function(e) {
            e.preventDefault();
            const modal = this.closest('.modal');
            if (modal) {
                modal.classList.remove('active');
            }
        });
    });

    // Close modal on outside click
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
    });

    // OTP request tracking
    let otpRequestCount = parseInt(localStorage.getItem('otp_request_count') || '0');
    let lastOtpRequestTime = parseInt(localStorage.getItem('last_otp_request_time') || '0');

    // Send OTP
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const email = resetEmailInput.value.trim();
            
            // Validate email
            const validation = Validation.validateEmail(email);
            if (!validation.valid) {
                UI.showError('reset-email-error', validation.error);
                return;
            }

            // Check OTP request rate limit
            const now = Date.now();
            const rateLimitWindow = 10 * 60 * 1000; // 10 minutes

            if (otpRequestCount >= 3 && (now - lastOtpRequestTime) < rateLimitWindow) {
                const remainingTime = Math.ceil((rateLimitWindow - (now - lastOtpRequestTime)) / 60000);
                UI.showToast(`Too many OTP requests. Please wait ${remainingTime} minutes.`, 'error', 5000);
                return;
            } else if (otpRequestCount >= 3) {
                otpRequestCount = 0;
            }

            // Check if email exists
            if (!MockDB.emailExists(email)) {
                UI.showError('reset-email-error', 'No account associated with this email address');
                return;
            }

            UI.clearError('reset-email-error');
            UI.setButtonLoading('sendOtpBtn', true);

            // Simulate API call
            setTimeout(() => {
                try {
                    // Generate OTP
                    const otp = MockDB.generateOTP(email);
                    
                    otpRequestCount++;
                    localStorage.setItem('otp_request_count', otpRequestCount.toString());
                    localStorage.setItem('last_otp_request_time', now.toString());

                    UI.setButtonLoading('sendOtpBtn', false);
                    UI.showToast(`OTP sent to ${email}! (Check console for demo OTP)`, 'success');
                    
                    // Close forgot password modal and open OTP modal
                    UI.closeModal('forgotPasswordModal');
                    openOTPModal(email);
                } catch (error) {
                    UI.setButtonLoading('sendOtpBtn', false);
                    UI.showToast('Failed to send OTP. Please try again.', 'error');
                }
            }, 1500);
        });
    }

    // OTP Modal
    const otpModal = document.getElementById('otpModal');
    const otpForm = document.getElementById('otpForm');
    const otpInputs = document.querySelectorAll('.otp-input');
    const resendOtpBtn = document.getElementById('resendOtp');
    let currentEmail = '';
    let otpTimer = null;

    function openOTPModal(email) {
        currentEmail = email;
        const emailDisplay = document.getElementById('otp-email');
        if (emailDisplay) {
            emailDisplay.textContent = email;
        }
        UI.openModal('otpModal');
        
        // Clear OTP inputs
        otpInputs.forEach(input => {
            input.value = '';
            input.classList.remove('error');
        });
        if (otpInputs.length > 0) {
            otpInputs[0].focus();
        }
        
        UI.clearError('otp-error');
        
        // Start timer
        startOTPTimer();
    }

    function startOTPTimer() {
        let timeLeft = 300; // 5 minutes
        const timerDisplay = document.getElementById('timer');
        if (resendOtpBtn) {
            resendOtpBtn.disabled = true;
        }

        if (otpTimer) clearInterval(otpTimer);

        otpTimer = setInterval(() => {
            timeLeft--;
            
            const minutes = Math.floor(timeLeft / 60);
            const seconds = timeLeft % 60;
            if (timerDisplay) {
                timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            }

            if (timeLeft <= 0) {
                clearInterval(otpTimer);
                if (timerDisplay) {
                    timerDisplay.textContent = 'Expired';
                }
                if (resendOtpBtn) {
                    resendOtpBtn.disabled = false;
                }
                UI.showToast('OTP has expired. Please request a new one.', 'warning');
            }
        }, 1000);
    }

    // OTP input handling
    otpInputs.forEach((input, index) => {
        input.addEventListener('input', function(e) {
            const value = this.value;
            
            // Only allow numbers
            if (!/^\d*$/.test(value)) {
                this.value = '';
                return;
            }

            // Move to next input
            if (value && index < otpInputs.length - 1) {
                otpInputs[index + 1].focus();
            }

            UI.clearError('otp-error');
        });

        input.addEventListener('keydown', function(e) {
            // Move to previous input on backspace
            if (e.key === 'Backspace' && !this.value && index > 0) {
                otpInputs[index - 1].focus();
            }
        });

        input.addEventListener('paste', function(e) {
            e.preventDefault();
            const pastedData = e.clipboardData.getData('text').slice(0, 6);
            
            if (!/^\d{6}$/.test(pastedData)) return;

            pastedData.split('').forEach((char, i) => {
                if (otpInputs[i]) {
                    otpInputs[i].value = char;
                }
            });
            
            if (otpInputs[5]) {
                otpInputs[5].focus();
            }
        });
    });

    // Resend OTP
    if (resendOtpBtn) {
        resendOtpBtn.addEventListener('click', function() {
            if (this.disabled) return;

            UI.showToast('Sending new OTP...', 'info');
            
            setTimeout(() => {
                const otp = MockDB.generateOTP(currentEmail);
                UI.showToast('New OTP sent! (Check console)', 'success');
                startOTPTimer();
            }, 1000);
        });
    }

    // Verify OTP
    if (otpForm) {
        otpForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const otp = Array.from(otpInputs).map(input => input.value).join('');
            
            const validation = Validation.validateOTP(otp);
            if (!validation.valid) {
                UI.showError('otp-error', validation.error);
                otpInputs.forEach(input => input.classList.add('error'));
                return;
            }

            UI.setButtonLoading('verifyOtpBtn', true);

            setTimeout(() => {
                const result = MockDB.verifyOTP(currentEmail, otp);
                
                if (!result.success) {
                    UI.setButtonLoading('verifyOtpBtn', false);
                    UI.showError('otp-error', result.error);
                    otpInputs.forEach(input => input.classList.add('error'));
                    UI.showToast(result.error, 'error');
                } else {
                    UI.setButtonLoading('verifyOtpBtn', false);
                    clearInterval(otpTimer);
                    UI.showToast('OTP verified successfully! You can now reset your password.', 'success');
                    
                    // In real app, redirect to password reset page
                    setTimeout(() => {
                        UI.closeModal('otpModal');
                        UI.showToast('Password reset feature will be implemented here', 'info');
                    }, 1500);
                }
            }, 1000);
        });
    }
});
