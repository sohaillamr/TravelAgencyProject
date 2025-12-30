// ===============================================
// BookingModel - Booking CRUD Operations
// ===============================================

import { StorageModel } from './StorageModel.js';
import { UserModel } from './UserModel.js';
import { PriceCalculationService } from '../services/PriceCalculator.js';

export class BookingModel {
    constructor() {
        this.storageModel = new StorageModel();
        this.userModel = new UserModel();
        this.priceCalculationService = PriceCalculationService;
        this.STORAGE_KEY = 'travelexplore_bookings';
    }

    // ========== Booking Retrieval ==========
    
    /**
     * Get all bookings
     * @returns {Array} - Array of booking objects
     */
    getAllBookings() {
        return this.storageModel.get(this.STORAGE_KEY, []);
    }

    /**
     * Get bookings for specific user
     * @param {string} userEmail - User email
     * @returns {Array} - Array of booking objects
     */
    getUserBookings(userEmail) {
        if (!userEmail) return [];
        const allBookings = this.getAllBookings();
        return allBookings
            .filter(b => b.userEmail.toLowerCase() === userEmail.toLowerCase())
            .sort((a, b) => new Date(b.bookedAt) - new Date(a.bookedAt));
    }

    /**
     * Get booking by ID
     * @param {string} bookingId - Booking ID
     * @returns {object|null} - Booking object or null
     */
    getBookingById(bookingId) {
        const bookings = this.getAllBookings();
        return bookings.find(b => b.id === bookingId) || null;
    }

    /**
     * Get upcoming bookings for user
     * @param {string} userEmail - User email
     * @returns {Array} - Array of upcoming bookings
     */
    getUpcomingBookings(userEmail) {
        const bookings = this.getUserBookings(userEmail);
        const now = new Date();
        
        return bookings.filter(b => {
            const startDate = new Date(b.startDate);
            return startDate > now && b.status !== 'cancelled';
        });
    }

    /**
     * Get past bookings for user
     * @param {string} userEmail - User email
     * @returns {Array} - Array of past bookings
     */
    getPastBookings(userEmail) {
        const bookings = this.getUserBookings(userEmail);
        const now = new Date();
        
        return bookings.filter(b => {
            const startDate = new Date(b.startDate);
            return startDate <= now;
        });
    }

    // ========== Booking Creation & Updates ==========
    
    /**
     * Create a new booking
     * @param {object} bookingData - Booking data
     * @returns {object} - {success: boolean, booking: object, message: string}
     */
    createBooking(bookingData) {
        const allBookings = this.getAllBookings();
        
        const booking = {
            ...bookingData,
            bookedAt: bookingData.bookedAt || new Date().toISOString(),
            status: 'confirmed',
            paymentStatus: 'paid'
        };
        
        allBookings.push(booking);
        const success = this.storageModel.set(this.STORAGE_KEY, allBookings);
        
        if (success) {
            // Update user statistics
            this.userModel.updateUserStats(booking.userEmail, {
                bookingCount: 1,
                totalSpent: booking.totalPrice
            });
        }
        
        return {
            success,
            booking,
            message: success ? 'Booking created successfully' : 'Failed to create booking'
        };
    }

    /**
     * Update booking status
     * @param {string} bookingId - Booking ID
     * @param {string} status - New status
     * @returns {object} - {success: boolean, message: string}
     */
    updateBookingStatus(bookingId, status) {
        const bookings = this.getAllBookings();
        const index = bookings.findIndex(b => b.id === bookingId);
        
        if (index === -1) {
            return {
                success: false,
                message: 'Booking not found'
            };
        }
        
        bookings[index].status = status;
        bookings[index].updatedAt = new Date().toISOString();
        
        const success = this.storageModel.set(this.STORAGE_KEY, bookings);
        
        return {
            success,
            message: success ? 'Booking status updated' : 'Failed to update booking'
        };
    }

    /**
     * Cancel a booking
     * @param {string} bookingId - Booking ID
     * @param {string} userEmail - User email (for verification)
     * @returns {object} - {success: boolean, message: string}
     */
    cancelBooking(bookingId, userEmail) {
        const bookings = this.getAllBookings();
        const index = bookings.findIndex(b => 
            b.id === bookingId && 
            b.userEmail.toLowerCase() === userEmail.toLowerCase()
        );
        
        if (index === -1) {
            return {
                success: false,
                message: 'Booking not found or unauthorized'
            };
        }
        
        // Update booking status to cancelled
        bookings[index].status = 'cancelled';
        bookings[index].cancelledAt = new Date().toISOString();
        
        const success = this.storageModel.set(this.STORAGE_KEY, bookings);
        
        return {
            success,
            message: success ? 'Booking cancelled successfully' : 'Failed to cancel booking'
        };
    }

    /**
     * Delete a booking permanently
     * @param {string} bookingId - Booking ID
     * @param {string} userEmail - User email (for verification)
     * @returns {object} - {success: boolean, message: string}
     */
    deleteBooking(bookingId, userEmail) {
        const bookings = this.getAllBookings();
        const filtered = bookings.filter(b => 
            !(b.id === bookingId && b.userEmail.toLowerCase() === userEmail.toLowerCase())
        );
        
        if (filtered.length === bookings.length) {
            return {
                success: false,
                message: 'Booking not found or unauthorized'
            };
        }
        
        const success = this.storageModel.set(this.STORAGE_KEY, filtered);
        
        return {
            success,
            message: success ? 'Booking deleted successfully' : 'Failed to delete booking'
        };
    }

    // ========== Statistics ==========
    
    /**
     * Calculate user statistics
     * @param {string} userEmail - User email
     * @returns {object} - Statistics object
     */
    getUserStats(userEmail) {
        const bookings = this.getUserBookings(userEmail);
        
        const totalBookings = bookings.length;
        const totalSpent = bookings.reduce((sum, b) => sum + b.totalPrice, 0);
        const totalTravelers = bookings.reduce((sum, b) => sum + b.travelers, 0);
        const averageBookingValue = totalBookings > 0 ? totalSpent / totalBookings : 0;
        
        const destinations = [...new Set(bookings.map(b => b.destination))];
        const favoriteDestination = destinations.length > 0 ? destinations[0] : 'None';
        
        return {
            totalBookings,
            totalSpent,
            totalTravelers,
            averageBookingValue,
            uniqueDestinations: destinations.length,
            favoriteDestination
        };
    }

    /**
     * Get booking statistics by trip
     * @param {number} tripId - Trip ID
     * @returns {object} - Booking statistics for trip
     */
    getTripBookingStats(tripId) {
        const allBookings = this.getAllBookings();
        const tripBookings = allBookings.filter(b => b.tripId === tripId);
        
        return {
            totalBookings: tripBookings.length,
            totalTravelers: tripBookings.reduce((sum, b) => sum + b.travelers, 0),
            totalRevenue: tripBookings.reduce((sum, b) => sum + b.totalPrice, 0),
            cancelledBookings: tripBookings.filter(b => b.status === 'cancelled').length
        };
    }

    // ========== Validation ==========
    
    /**
     * Check if user can book trip
     * @param {string} userEmail - User email
     * @param {number} tripId - Trip ID
     * @param {number} travelers - Number of travelers
     * @returns {object} - {canBook: boolean, message: string}
     */
    canBookTrip(userEmail, tripId, travelers) {
        if (!userEmail) {
            return {
                canBook: false,
                message: 'User must be logged in'
            };
        }
        
        if (travelers < 1) {
            return {
                canBook: false,
                message: 'Must have at least 1 traveler'
            };
        }
        
        return {
            canBook: true,
            message: 'Can proceed with booking'
        };
    }
}