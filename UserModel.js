// ===============================================
// UserModel - User CRUD Operations
// ===============================================

import { StorageModel } from './StorageModel.js';

export class UserModel {
    constructor() {
        this.storageModel = new StorageModel();
        this.STORAGE_KEY = 'travelexplore_users';
        this.CURRENT_USER_KEY = 'travelexplore_current_user';
    }

    // ========== User Retrieval ==========
    
    /**
     * Get all users
     * @returns {Array} - Array of user objects
     */
    getAllUsers() {
        return this.storageModel.get(this.STORAGE_KEY, []);
    }

    /**
     * Find user by email
     * @param {string} email - User email
     * @returns {object|null} - User object or null
     */
    findUserByEmail(email) {
        const users = this.getAllUsers();
        return users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
    }

    /**
     * Check if user exists
     * @param {string} email - User email
     * @returns {boolean}
     */
    userExists(email) {
        return this.findUserByEmail(email) !== null;
    }

    /**
     * Get current logged-in user
     * @returns {object|null} - User object or null
     */
    getCurrentUser() {
        const email = localStorage.getItem(this.CURRENT_USER_KEY);
        if (!email) return null;
        
        const user = this.findUserByEmail(email);
        if (user) {
            this.updateLastLogin(email);
        }
        return user;
    }

    // ========== User Creation & Updates ==========
    
    /**
     * Register a new user
     * @param {string} name - User's full name
     * @param {string} email - User's email
     * @param {string} password - User's password
     * @returns {object} - {success: boolean, user: object, message: string}
     */
    register(name, email, password) {
        // Check if user already exists
        if (this.userExists(email)) {
            return {
                success: false,
                message: 'User already exists'
            };
        }

        const users = this.getAllUsers();
        const newUser = {
            id: `USER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            name,
            email,
            password, // In production, this should be hashed
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString(),
            bookingCount: 0,
            totalSpent: 0
        };

        users.push(newUser);
        this.storageModel.set(this.STORAGE_KEY, users);
        
        // Set as current user
        localStorage.setItem(this.CURRENT_USER_KEY, email);

        return {
            success: true,
            user: newUser,
            message: 'User registered successfully'
        };
    }

    /**
     * Login user
     * @param {string} email - User's email
     * @param {string} password - User's password
     * @returns {object} - {success: boolean, user: object, message: string}
     */
    login(email, password) {
        const user = this.findUserByEmail(email);

        if (!user) {
            return {
                success: false,
                message: 'No account found. Please register first.'
            };
        }

        if (user.password !== password) {
            return {
                success: false,
                message: 'Incorrect password. Please try again.'
            };
        }

        // Update last login
        this.updateLastLogin(email);
        
        // Set as current user
        localStorage.setItem(this.CURRENT_USER_KEY, email);

        return {
            success: true,
            user: user,
            message: 'Login successful'
        };
    }

    /**
     * Logout current user
     * @returns {boolean}
     */
    logout() {
        localStorage.removeItem(this.CURRENT_USER_KEY);
        return true;
    }

    /**
     * Update user's last login time
     * @param {string} email - User email
     * @returns {boolean}
     */
    updateLastLogin(email) {
        const users = this.getAllUsers();
        const index = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
        
        if (index === -1) return false;
        
        users[index].lastLogin = new Date().toISOString();
        return this.storageModel.set(this.STORAGE_KEY, users);
    }

    /**
     * Update user statistics
     * @param {string} email - User email
     * @param {object} stats - Stats to update (bookingCount, totalSpent)
     * @returns {boolean}
     */
    updateUserStats(email, stats) {
        const users = this.getAllUsers();
        const index = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
        
        if (index === -1) return false;
        
        if (stats.bookingCount !== undefined) {
            users[index].bookingCount = (users[index].bookingCount || 0) + stats.bookingCount;
        }
        
        if (stats.totalSpent !== undefined) {
            users[index].totalSpent = (users[index].totalSpent || 0) + stats.totalSpent;
        }
        
        users[index].updatedAt = new Date().toISOString();
        
        return this.storageModel.set(this.STORAGE_KEY, users);
    }

    /**
     * Update user data
     * @param {string} email - User email
     * @param {object} updates - Fields to update
     * @returns {boolean}
     */
    updateUser(email, updates) {
        const users = this.getAllUsers();
        const index = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
        
        if (index === -1) return false;
        
        users[index] = {
            ...users[index],
            ...updates,
            updatedAt: new Date().toISOString()
        };
        
        return this.storageModel.set(this.STORAGE_KEY, users);
    }

    /**
     * Delete user account
     * @param {string} email - User email
     * @returns {boolean}
     */
    deleteUser(email) {
        const users = this.getAllUsers();
        const filtered = users.filter(u => u.email.toLowerCase() !== email.toLowerCase());
        return this.storageModel.set(this.STORAGE_KEY, filtered);
    }

    // ========== Validation ==========
    
    /**
     * Validate email address
     * @param {string} email - Email address
     * @returns {boolean}
     */
    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email) && email.length <= 254;
    }

    /**
     * Validate password strength
     * @param {string} password - Password
     * @returns {object} - {valid: boolean, strength: string, message: string}
     */
    validatePassword(password) {
        if (password.length < 6) {
            return {
                valid: false,
                strength: 'weak',
                message: 'Password must be at least 6 characters'
            };
        }
        
        let strength = 'weak';
        let score = 0;
        
        if (password.length >= 8) score++;
        if (password.length >= 12) score++;
        if (/[a-z]/.test(password)) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^a-zA-Z0-9]/.test(password)) score++;
        
        if (score >= 5) strength = 'strong';
        else if (score >= 3) strength = 'medium';
        
        return {
            valid: password.length >= 6,
            strength,
            message: `Password strength: ${strength}`
        };
    }

    // ========== Session Management ==========
    
    /**
     * Check if user is logged in
     * @returns {boolean}
     */
    isLoggedIn() {
        return !!localStorage.getItem(this.CURRENT_USER_KEY);
    }

    /**
     * Get current user email
     * @returns {string|null}
     */
    getCurrentUserEmail() {
        return localStorage.getItem(this.CURRENT_USER_KEY);
    }
}