// ===============================================
// ValidationService.js - All validation logic
// Used by: AuthController, BookingController
// ===============================================

export class ValidationService {
    
    // ========== Email Validation ==========
    static validateEmail(email) {
        if (!email || typeof email !== 'string') return false;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email.trim()) && email.length <= 254;
    }
    
    // ========== Password Validation ==========
    static validatePassword(password) {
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
    
    // ========== Phone Validation ==========
    static validatePhone(phone) {
        const cleaned = phone.replace(/[\s\-\(\)]/g, '');
        return /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/.test(cleaned);
    }
    
    // ========== Name Validation ==========
    static validateName(name) {
        return /^[a-zA-Z\s\-']{2,50}$/.test(name);
    }
    
    // ========== Passport Validation ==========
    static validatePassport(passport) {
        return /^[A-Z0-9]{6,12}$/i.test(passport);
    }
    
    // ========== Card Validation ==========
    static validateCard(cardNumber) {
        const cleaned = cardNumber.replace(/\s/g, '');
        // Accept any 16-digit number (simplified validation)
        return /^\d{16}$/.test(cleaned);
    }
    
    static getCardType(cardNumber) {
        const cleaned = cardNumber.replace(/\s/g, '');
        
        if (/^4/.test(cleaned)) return 'visa';
        if (/^5[1-5]/.test(cleaned)) return 'mastercard';
        if (/^3[47]/.test(cleaned)) return 'amex';
        if (/^6(?:011|5)/.test(cleaned)) return 'discover';
        
        return 'unknown';
    }
    
    // ========== Expiry Validation ==========
    static validateExpiry(expiry) {
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
            return false;
        }
        
        const [month, year] = expiry.split('/');
        const now = new Date();
        const currentYear = now.getFullYear() % 100;
        const currentMonth = now.getMonth() + 1;
        
        const expYear = parseInt(year);
        const expMonth = parseInt(month);
        
        if (expYear < currentYear) {
            return false;
        }
        
        if (expYear === currentYear && expMonth < currentMonth) {
            return false;
        }
        
        return true;
    }
    
    // ========== CVV Validation ==========
    static validateCVV(cvv) {
        return /^\d{3,4}$/.test(cvv);
    }
    
    // ========== Date Validation ==========
    static validateDate(dateString) {
        const date = new Date(dateString);
        return date instanceof Date && !isNaN(date);
    }
    
    static isDateInRange(dateString, minDate, maxDate) {
        const date = new Date(dateString);
        const min = new Date(minDate);
        const max = new Date(maxDate);
        
        return date >= min && date <= max;
    }
}