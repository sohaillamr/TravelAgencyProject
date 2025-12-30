// Application Constants
export const Constants = {
    // App Configuration
    APP_NAME: 'TravelExplore',
    APP_VERSION: '1.0.0',
    
    // Storage Keys
    STORAGE_KEYS: {
        USERS: 'users',
        BOOKINGS: 'bookings',
        CURRENT_USER: 'currentUser',
        FILTERS: 'filters',
        PREFERENCES: 'userPreferences'
    },
    
    // Trip Types
    TRIP_TYPES: {
        ALL: 'all',
        ADVENTURE: 'Adventure',
        BEACH: 'Beach',
        CULTURE: 'Culture'
    },
    
    // Booking Steps
    BOOKING_STEPS: {
        TRAVELERS: 0,
        PASSENGERS: 1,
        PAYMENT: 2
    },
    
    // Views/Routes
    VIEWS: {
        LOGIN: 'login',
        REGISTER: 'register',
        DISCOVER: 'discover',
        TRIP_DETAILS: 'tripDetails',
        BOOKING: 'booking',
        DASHBOARD: 'dashboard'
    },
    
    // Validation Rules
    VALIDATION: {
        MIN_PASSWORD_LENGTH: 6,
        CARD_NUMBER_LENGTH: 16,
        CVV_LENGTH: 3,
        MIN_DURATION: 3,
        MAX_DURATION: 15,
        MIN_PRICE: 0,
        MAX_PRICE: 5000,
        MIN_TRAVELERS: 1
    },
    
    // Business Rules
    BUSINESS_RULES: {
        CANCELLATION_HOURS: 48,
        DEFAULT_TRIP_START_DAYS: 30
    },
    
    // Regex Patterns
    REGEX: {
        EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        CARD_NUMBER: /^\d{16}$/,
        EXPIRY_DATE: /^(0[1-9]|1[0-2])\/\d{2}$/,
        CVV: /^\d{3}$/,
        PHONE: /^\+?[\d\s\-()]+$/
    },
    
    // Date Formats
    DATE_FORMATS: {
        ISO: 'YYYY-MM-DD',
        DISPLAY: 'MMM DD, YYYY',
        FULL: 'MMMM DD, YYYY'
    },
    
    // UI Messages
    MESSAGES: {
        SUCCESS: {
            REGISTRATION: 'Account created successfully! Welcome aboard!',
            BOOKING: 'Booking successful! Your voucher has been downloaded.',
            LOGOUT: 'Logged out successfully.',
            CANCELLATION: 'Booking cancelled successfully.'
        },
        ERROR: {
            NO_ACCOUNT: 'No account found with this email. Please register first.',
            WRONG_PASSWORD: 'Incorrect password. Please try again.',
            PASSWORD_MISMATCH: 'Passwords do not match. Please try again.',
            ACCOUNT_EXISTS: 'An account with this email already exists. Please login.',
            INVALID_EMAIL: 'Please enter a valid email address.',
            INVALID_CARD: 'Invalid card number. Must be 16 digits.',
            INVALID_EXPIRY: 'Invalid expiry date. Format: MM/YY',
            INVALID_CVV: 'Invalid CVV. Must be 3 digits.',
            INCOMPLETE_DETAILS: 'Please fill in all passenger details',
            LOGIN_REQUIRED: 'Please login to continue.'
        },
        CONFIRM: {
            LOGOUT: 'Are you sure you want to logout?',
            CANCEL_BOOKING: 'Are you sure you want to cancel this booking?'
        },
        INFO: {
            NO_TRIPS: 'No trips found matching your filters.',
            NO_BOOKINGS: 'No bookings yet. Start exploring our amazing trips!',
            CANCELLATION_POLICY: 'Cancellation available only 48+ hours before trip start'
        }
    },
    
    // Default Filter Values
    DEFAULT_FILTERS: {
        search: '',
        type: 'all',
        minDuration: 3,
        maxDuration: 15,
        minPrice: 0,
        maxPrice: 5000
    },
    
    // PDF Configuration
    PDF_CONFIG: {
        TITLE: 'TRAVEL BOOKING VOUCHER',
        FONT_SIZE: {
            TITLE: 20,
            NORMAL: 12,
            SMALL: 10
        },
        MARGINS: {
            LEFT: 20,
            TOP: 20
        }
    },
    
    // Animation Durations (ms)
    ANIMATION: {
        FAST: 200,
        NORMAL: 300,
        SLOW: 500
    },
    
    // API/CDN URLs (if needed)
    CDN: {
        TAILWIND: 'https://cdn.tailwindcss.com',
        LUCIDE: 'https://unpkg.com/lucide@latest',
        JSPDF: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
    }
};