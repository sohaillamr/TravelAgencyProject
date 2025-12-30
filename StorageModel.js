// ===============================================
// StorageModel - Base Storage Operations
// ===============================================

export class StorageModel {
    constructor() {
        this.storage = localStorage;
    }

    // ========== Core Storage Operations ==========
    
    /**
     * Safely get data from localStorage
     * @param {string} key - Storage key
     * @param {any} defaultValue - Default value if key doesn't exist
     * @returns {any} - Parsed data or default value
     */
    get(key, defaultValue = null) {
        try {
            const item = this.storage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error(`Error reading from localStorage (${key}):`, error);
            return defaultValue;
        }
    }

    /**
     * Safely set data to localStorage
     * @param {string} key - Storage key
     * @param {any} value - Data to save
     * @returns {boolean} - Success status
     */
    set(key, value) {
        try {
            this.storage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`Error writing to localStorage (${key}):`, error);
            if (error.name === 'QuotaExceededError') {
                alert('Storage quota exceeded. Please clear some data.');
            }
            return false;
        }
    }

    /**
     * Safely remove item from localStorage
     * @param {string} key - Storage key
     * @returns {boolean} - Success status
     */
    remove(key) {
        try {
            this.storage.removeItem(key);
            return true;
        } catch (error) {
            console.error(`Error removing from localStorage (${key}):`, error);
            return false;
        }
    }

    /**
     * Clear all data from localStorage
     * @returns {boolean} - Success status
     */
    clear() {
        try {
            this.storage.clear();
            return true;
        } catch (error) {
            console.error('Error clearing localStorage:', error);
            return false;
        }
    }

    /**
     * Check if key exists in localStorage
     * @param {string} key - Storage key
     * @returns {boolean}
     */
    has(key) {
        return this.storage.getItem(key) !== null;
    }

    /**
     * Get all keys in localStorage
     * @returns {Array} - Array of keys
     */
    keys() {
        return Object.keys(this.storage);
    }

    /**
     * Get storage size in bytes
     * @returns {number} - Size in bytes
     */
    getSize() {
        let totalSize = 0;
        for (let key in this.storage) {
            if (this.storage.hasOwnProperty(key)) {
                totalSize += this.storage[key].length + key.length;
            }
        }
        return totalSize;
    }

    /**
     * Get storage statistics
     * @returns {object} - Storage statistics
     */
    getStats() {
        const size = this.getSize();
        return {
            totalSize: size,
            totalSizeKB: (size / 1024).toFixed(2),
            totalSizeMB: (size / (1024 * 1024)).toFixed(2),
            itemCount: this.storage.length
        };
    }
}