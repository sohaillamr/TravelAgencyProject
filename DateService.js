// ===============================================
// DateService.js - Date utilities and formatting
// Used by: BookingController, DashboardController, VoucherService
// ===============================================

export class DateService {
    
    // ========== Date Boundaries for Booking ==========
    static getMinBookingDate() {
        const date = new Date();
        date.setDate(date.getDate() + 7); // Minimum 7 days advance booking
        return date.toISOString().split('T')[0];
    }
    
    static getMaxBookingDate() {
        const date = new Date();
        date.setFullYear(date.getFullYear() + 1); // Maximum 1 year advance booking
        return date.toISOString().split('T')[0];
    }
    
    // ========== Date Formatting ==========
    static formatDate(dateString) {
        if (!dateString) return 'Invalid Date';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Invalid Date';
        
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    static formatShortDate(dateString) {
        if (!dateString) return 'Invalid Date';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Invalid Date';
        
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }
    
    static formatDateTime(dateString) {
        if (!dateString) return 'Invalid Date';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Invalid Date';
        
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    
    // ========== Date Calculations ==========
    static calculateEndDate(startDate, duration) {
        if (!startDate || !duration) return null;
        const start = new Date(startDate);
        if (isNaN(start.getTime())) return null;
        
        start.setDate(start.getDate() + duration);
        return start.toISOString().split('T')[0];
    }
    
    static getDaysBetween(startDate, endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diff = end - start;
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    }
    
    static getHoursBetween(startDate, endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diff = end - start;
        return diff / (1000 * 60 * 60);
    }
    
    // ========== Date Validation ==========
    static isValidDate(dateString) {
        if (!dateString) return false;
        const date = new Date(dateString);
        return date instanceof Date && !isNaN(date.getTime());
    }
    
    static isFutureDate(dateString) {
        if (!this.isValidDate(dateString)) return false;
        const date = new Date(dateString);
        const now = new Date();
        return date > now;
    }
    
    static isPastDate(dateString) {
        if (!this.isValidDate(dateString)) return false;
        const date = new Date(dateString);
        const now = new Date();
        return date < now;
    }
    
    static isToday(dateString) {
        if (!this.isValidDate(dateString)) return false;
        const date = new Date(dateString);
        const today = new Date();
        return date.toDateString() === today.toDateString();
    }
    
    // ========== Booking Date Validation ==========
    static isValidBookingDate(dateString) {
        if (!this.isValidDate(dateString)) return false;
        
        const date = new Date(dateString);
        const minDate = new Date(this.getMinBookingDate());
        const maxDate = new Date(this.getMaxBookingDate());
        
        return date >= minDate && date <= maxDate;
    }
    
    // ========== Relative Time (for UI display) ==========
    static getRelativeTime(dateString) {
        if (!this.isValidDate(dateString)) return 'Invalid Date';
        
        const date = new Date(dateString);
        const now = new Date();
        const diff = date - now;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        
        if (days < -365) {
            const years = Math.floor(-days / 365);
            return `${years} year${years > 1 ? 's' : ''} ago`;
        } else if (days < -30) {
            const months = Math.floor(-days / 30);
            return `${months} month${months > 1 ? 's' : ''} ago`;
        } else if (days < -7) {
            const weeks = Math.floor(-days / 7);
            return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
        } else if (days < -1) {
            return `${Math.abs(days)} days ago`;
        } else if (days === -1) {
            return 'Yesterday';
        } else if (days === 0) {
            return 'Today';
        } else if (days === 1) {
            return 'Tomorrow';
        } else if (days < 7) {
            return `In ${days} days`;
        } else if (days < 30) {
            const weeks = Math.floor(days / 7);
            return `In ${weeks} week${weeks > 1 ? 's' : ''}`;
        } else if (days < 365) {
            const months = Math.floor(days / 30);
            return `In ${months} month${months > 1 ? 's' : ''}`;
        } else {
            const years = Math.floor(days / 365);
            return `In ${years} year${years > 1 ? 's' : ''}`;
        }
    }
    
    // ========== Date Range Formatting ==========
    static formatDateRange(startDate, endDate) {
        if (!this.isValidDate(startDate) || !this.isValidDate(endDate)) {
            return 'Invalid Date Range';
        }
        
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        const startFormatted = start.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
        
        const endFormatted = end.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
        
        return `${startFormatted} - ${endFormatted}`;
    }
    
    // ========== Trip Duration Formatting ==========
    static formatDuration(days) {
        if (!days || days < 1) return '0 days';
        
        if (days === 1) return '1 day';
        
        if (days < 7) return `${days} days`;
        
        if (days === 7) return '1 week';
        
        if (days < 30) {
            const weeks = Math.floor(days / 7);
            const remainingDays = days % 7;
            if (remainingDays === 0) {
                return `${weeks} week${weeks > 1 ? 's' : ''}`;
            }
            return `${weeks} week${weeks > 1 ? 's' : ''} ${remainingDays} day${remainingDays > 1 ? 's' : ''}`;
        }
        
        const months = Math.floor(days / 30);
        const remainingDays = days % 30;
        if (remainingDays === 0) {
            return `${months} month${months > 1 ? 's' : ''}`;
        }
        return `${months} month${months > 1 ? 's' : ''} ${remainingDays} day${remainingDays > 1 ? 's' : ''}`;
    }
    
    // ========== Current Date/Time ==========
    static getCurrentDate() {
        return new Date().toISOString().split('T')[0];
    }
    
    static getCurrentDateTime() {
        return new Date().toISOString();
    }
    
    static getCurrentTimestamp() {
        return Date.now();
    }
}