// UI Helper Utilities
export const UIHelper = {
    /**
     * Show toast notification
     * @param {string} message - Message to display
     * @param {string} type - success, error, info, warning
     */
    showToast: (message, type = 'info') => {
        const toast = document.createElement('div');
        const colors = {
            success: 'bg-green-500',
            error: 'bg-red-500',
            info: 'bg-blue-500',
            warning: 'bg-yellow-500'
        };
        
        toast.className = `fixed top-4 right-4 ${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg z-50 transition-opacity duration-300`;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },
    
    /**
     * Show loading spinner
     * @param {string} container - Container element ID
     */
    showLoading: (container = 'mainContainer') => {
        const element = document.getElementById(container);
        if (element) {
            element.innerHTML = `
                <div class="flex items-center justify-center min-h-screen">
                    <div class="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600"></div>
                </div>
            `;
        }
    },
    
    /**
     * Hide loading spinner and show content
     * @param {string} container - Container element ID
     * @param {string} content - HTML content to display
     */
    hideLoading: (container, content) => {
        const element = document.getElementById(container);
        if (element) {
            element.innerHTML = content;
        }
    },
    
    /**
     * Format currency
     * @param {number} amount - Amount to format
     * @param {string} currency - Currency symbol
     * @returns {string} Formatted currency
     */
    formatCurrency: (amount, currency = '$') => {
        return `${currency}${amount.toLocaleString('en-US')}`;
    },
    
    /**
     * Format date to readable string
     * @param {string|Date} date - Date to format
     * @returns {string} Formatted date
     */
    formatDate: (date) => {
        const d = new Date(date);
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return d.toLocaleDateString('en-US', options);
    },
    
    /**
     * Format date to short format
     * @param {string|Date} date - Date to format
     * @returns {string} Formatted date (MM/DD/YYYY)
     */
    formatDateShort: (date) => {
        const d = new Date(date);
        return d.toLocaleDateString('en-US');
    },
    
    /**
     * Debounce function for search inputs
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in ms
     * @returns {Function} Debounced function
     */
    debounce: (func, wait = 300) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    /**
     * Smooth scroll to element
     * @param {string} elementId - Element ID to scroll to
     */
    scrollToElement: (elementId) => {
        const element = document.getElementById(elementId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    },
    
    /**
     * Scroll to top of page
     */
    scrollToTop: () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    
    /**
     * Confirm dialog with custom message
     * @param {string} message - Confirmation message
     * @returns {boolean} User's choice
     */
    confirm: (message) => {
        return window.confirm(message);
    },
    
    /**
     * Alert dialog with custom message
     * @param {string} message - Alert message
     */
    alert: (message) => {
        window.alert(message);
    },
    
    /**
     * Validate form fields
     * @param {HTMLFormElement} form - Form element
     * @returns {boolean} Is form valid
     */
    validateForm: (form) => {
        const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
        let isValid = true;
        
        inputs.forEach(input => {
            if (!input.value.trim()) {
                input.classList.add('border-red-500');
                isValid = false;
            } else {
                input.classList.remove('border-red-500');
            }
        });
        
        return isValid;
    },
    
    /**
     * Clear form fields
     * @param {HTMLFormElement} form - Form element
     */
    clearForm: (form) => {
        if (form) {
            form.reset();
        }
    },
    
    /**
     * Toggle element visibility
     * @param {string} elementId - Element ID
     * @param {boolean} show - Show or hide
     */
    toggleVisibility: (elementId, show) => {
        const element = document.getElementById(elementId);
        if (element) {
            element.style.display = show ? 'block' : 'none';
        }
    },
    
    /**
     * Add CSS class to element
     * @param {string} elementId - Element ID
     * @param {string} className - Class name to add
     */
    addClass: (elementId, className) => {
        const element = document.getElementById(elementId);
        if (element) {
            element.classList.add(className);
        }
    },
    
    /**
     * Remove CSS class from element
     * @param {string} elementId - Element ID
     * @param {string} className - Class name to remove
     */
    removeClass: (elementId, className) => {
        const element = document.getElementById(elementId);
        if (element) {
            element.classList.remove(className);
        }
    },
    
    /**
     * Toggle CSS class on element
     * @param {string} elementId - Element ID
     * @param {string} className - Class name to toggle
     */
    toggleClass: (elementId, className) => {
        const element = document.getElementById(elementId);
        if (element) {
            element.classList.toggle(className);
        }
    },
    
    /**
     * Create icon element (using Lucide)
     * @param {string} iconName - Lucide icon name
     * @param {string} className - Additional CSS classes
     * @returns {string} Icon HTML
     */
    createIcon: (iconName, className = 'w-5 h-5') => {
        return `<i data-lucide="${iconName}" class="${className}"></i>`;
    },
    
    /**
     * Refresh Lucide icons (call after DOM updates)
     */
    refreshIcons: () => {
        if (window.lucide) {
            window.lucide.createIcons();
        }
    },
    
    /**
     * Create loading button state
     * @param {HTMLButtonElement} button - Button element
     * @param {boolean} loading - Is loading
     * @param {string} text - Button text when not loading
     */
    setButtonLoading: (button, loading, text = 'Submit') => {
        if (!button) return;
        
        if (loading) {
            button.disabled = true;
            button.innerHTML = `
                <div class="flex items-center justify-center">
                    <div class="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-2"></div>
                    Processing...
                </div>
            `;
        } else {
            button.disabled = false;
            button.textContent = text;
        }
    },
    
    /**
     * Copy text to clipboard
     * @param {string} text - Text to copy
     */
    copyToClipboard: async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            UIHelper.showToast('Copied to clipboard!', 'success');
        } catch (err) {
            UIHelper.showToast('Failed to copy', 'error');
        }
    },
    
    /**
     * Format phone number for display
     * @param {string} phone - Phone number
     * @returns {string} Formatted phone
     */
    formatPhone: (phone) => {
        const cleaned = phone.replace(/\D/g, '');
        const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
        if (match) {
            return `(${match[1]}) ${match[2]}-${match[3]}`;
        }
        return phone;
    },
    
    /**
     * Truncate text with ellipsis
     * @param {string} text - Text to truncate
     * @param {number} length - Max length
     * @returns {string} Truncated text
     */
    truncateText: (text, length = 100) => {
        if (text.length <= length) return text;
        return text.substring(0, length) + '...';
    },
    
    /**
     * Calculate days between two dates
     * @param {string|Date} date1 - First date
     * @param {string|Date} date2 - Second date
     * @returns {number} Days difference
     */
    daysBetween: (date1, date2) => {
        const d1 = new Date(date1);
        const d2 = new Date(date2);
        const diffTime = Math.abs(d2 - d1);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    },
    
    /**
     * Check if date is in the past
     * @param {string|Date} date - Date to check
     * @returns {boolean} Is past date
     */
    isPastDate: (date) => {
        return new Date(date) < new Date();
    },
    
    /**
     * Generate random ID
     * @param {string} prefix - Prefix for ID
     * @returns {string} Generated ID
     */
    generateId: (prefix = 'ID') => {
        return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
    }
};