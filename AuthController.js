// ===============================================
// AuthController - Handles Login/Register/Logout
// ===============================================

import { UserModel } from '../models/UserModel.js';
import { AuthViews } from '../views/AuthViews.js';
import { UIHelper } from '../utils/UIHelper.js';

export class AuthController {
    constructor(router) {
        this.router = router;
        this.userModel = new UserModel();
    }

    // ========== Render Auth Views ==========
    
    showLogin() {
        const container = document.getElementById('mainContainer');
        const nav = document.getElementById('mainNav');
        
        nav.classList.add('nav-hidden');
        nav.classList.remove('nav-visible');
        container.classList.remove('with-nav');
        
        container.innerHTML = AuthViews.renderLogin();
        this.attachLoginListeners();
    }

    showRegister() {
        const container = document.getElementById('mainContainer');
        const nav = document.getElementById('mainNav');
        
        nav.classList.add('nav-hidden');
        nav.classList.remove('nav-visible');
        container.classList.remove('with-nav');
        
        container.innerHTML = AuthViews.renderRegister();
        this.attachRegisterListeners();
    }

    // ========== Login Logic ==========
    
    attachLoginListeners() {
        document.getElementById('loginForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        document.getElementById('goToRegister')?.addEventListener('click', () => {
            this.router.navigate('register');
        });

        document.querySelectorAll('#browseAsGuest').forEach(btn => {
            btn.addEventListener('click', () => {
                this.router.navigate('discover');
            });
        });
    }

    handleLogin() {
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;

        // Validate email format
        if (!this.userModel.validateEmail(email)) {
            UIHelper.showToast('Please enter a valid email address', 'error');
            return;
        }

        // Attempt to login
        const result = this.userModel.login(email, password);

        if (!result.success) {
            UIHelper.showToast(result.message, 'error');
            return;
        }

        // Success
        UIHelper.showToast(`Welcome back, ${result.user.name}!`, 'success');
        this.router.setCurrentUser(result.user);
        this.router.navigate('discover');
    }

    // ========== Register Logic ==========
    
    attachRegisterListeners() {
        document.getElementById('registerForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });

        document.getElementById('goToLogin')?.addEventListener('click', () => {
            this.router.navigate('login');
        });

        document.querySelectorAll('#browseAsGuest').forEach(btn => {
            btn.addEventListener('click', () => {
                this.router.navigate('discover');
            });
        });
    }

    handleRegister() {
        const name = document.getElementById('registerName').value.trim();
        const email = document.getElementById('registerEmail').value.trim();
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('registerConfirmPassword').value;

        // Validate inputs
        if (!name) {
            UIHelper.showToast('Please enter your name', 'error');
            return;
        }

        if (!this.userModel.validateEmail(email)) {
            UIHelper.showToast('Please enter a valid email address', 'error');
            return;
        }

        const passwordValidation = this.userModel.validatePassword(password);
        if (!passwordValidation.valid) {
            UIHelper.showToast(passwordValidation.message, 'error');
            return;
        }

        if (password !== confirmPassword) {
            UIHelper.showToast('Passwords do not match', 'error');
            return;
        }

        // Check if user already exists
        if (this.userModel.userExists(email)) {
            UIHelper.showToast('Account already exists. Please login.', 'error');
            return;
        }

        // Create new user
        const result = this.userModel.register(name, email, password);

        if (!result.success) {
            UIHelper.showToast(result.message, 'error');
            return;
        }

        // Success
        UIHelper.showToast('Account created successfully! Welcome!', 'success');
        this.router.setCurrentUser(result.user);
        this.router.navigate('discover');
    }

    // ========== Logout Logic ==========
    
    handleLogout() {
        if (!this.router.currentUser) {
            this.router.navigate('login');
            return;
        }

        if (confirm('Are you sure you want to logout?')) {
            this.userModel.logout();
            this.router.setCurrentUser(null);
            UIHelper.showToast('Logged out successfully. You can continue browsing as a guest.', 'info');
            this.router.navigate('discover');
        }
    }
}