// ===============================================
// TripModel - Trip Data & Queries
// ===============================================

import { TRIPS_DATABASE } from '../data.js';
import { FilterService } from '../services/FilterService.js';

export class TripModel {
    constructor() {
        this.trips = TRIPS_DATABASE;
        this.filterService = new FilterService();
    }

    // ========== Trip Retrieval ==========
    
    /**
     * Get all trips
     * @returns {Array} - Array of trip objects
     */
    getAllTrips() {
        return this.trips;
    }

    /**
     * Get trip by ID
     * @param {number} tripId - Trip ID
     * @returns {object|null} - Trip object or null
     */
    getTripById(tripId) {
        return this.trips.find(t => t.id === tripId) || null;
    }

    /**
     * Get trips by type
     * @param {string} type - Trip type (Adventure, Beach, Culture)
     * @returns {Array} - Array of trip objects
     */
    getTripsByType(type) {
        if (type === 'all') return this.trips;
        return this.trips.filter(t => t.type === type);
    }

    /**
     * Get trips by destination
     * @param {string} destination - Destination name or partial match
     * @returns {Array} - Array of trip objects
     */
    getTripsByDestination(destination) {
        const searchTerm = destination.toLowerCase();
        return this.trips.filter(t => 
            t.destination.toLowerCase().includes(searchTerm)
        );
    }

    /**
     * Search trips by keyword
     * @param {string} keyword - Search keyword
     * @returns {Array} - Array of trip objects
     */
    searchTrips(keyword) {
        const searchTerm = keyword.toLowerCase();
        return this.trips.filter(t => 
            t.title.toLowerCase().includes(searchTerm) ||
            t.destination.toLowerCase().includes(searchTerm) ||
            t.description.toLowerCase().includes(searchTerm)
        );
    }

    // ========== Filtering & Sorting ==========
    
    /**
     * Get filtered trips based on criteria
     * @param {object} filters - Filter object
     * @returns {Array} - Filtered and sorted trips
     */
    getFilteredTrips(filters) {
        let filtered = this.filterService.filterTrips(this.trips, filters);
        return this.filterService.sortTrips(filtered, filters.sortBy);
    }

    /**
     * Get trips by price range
     * @param {number} minPrice - Minimum price
     * @param {number} maxPrice - Maximum price
     * @returns {Array} - Array of trip objects
     */
    getTripsByPriceRange(minPrice, maxPrice) {
        return this.trips.filter(t => 
            t.price >= minPrice && t.price <= maxPrice
        );
    }

    /**
     * Get trips by duration range
     * @param {number} minDuration - Minimum duration in days
     * @param {number} maxDuration - Maximum duration in days
     * @returns {Array} - Array of trip objects
     */
    getTripsByDurationRange(minDuration, maxDuration) {
        return this.trips.filter(t => 
            t.duration >= minDuration && t.duration <= maxDuration
        );
    }

    /**
     * Get trips by minimum rating
     * @param {number} minRating - Minimum rating
     * @returns {Array} - Array of trip objects
     */
    getTripsByRating(minRating) {
        return this.trips.filter(t => t.rating >= minRating);
    }

    /**
     * Get trips with available seats
     * @param {number} minSeats - Minimum seats required
     * @returns {Array} - Array of trip objects
     */
    getTripsWithSeats(minSeats = 1) {
        return this.trips.filter(t => t.seatsRemaining >= minSeats);
    }

    // ========== Statistics ==========
    
    /**
     * Get trip statistics
     * @returns {object} - Statistics object
     */
    getTripStatistics() {
        return {
            totalTrips: this.trips.length,
            averagePrice: this.trips.reduce((sum, t) => sum + t.price, 0) / this.trips.length,
            averageRating: this.trips.reduce((sum, t) => sum + t.rating, 0) / this.trips.length,
            averageDuration: this.trips.reduce((sum, t) => sum + t.duration, 0) / this.trips.length,
            totalSeatsAvailable: this.trips.reduce((sum, t) => sum + t.seatsRemaining, 0),
            tripsByType: {
                Adventure: this.trips.filter(t => t.type === 'Adventure').length,
                Beach: this.trips.filter(t => t.type === 'Beach').length,
                Culture: this.trips.filter(t => t.type === 'Culture').length
            }
        };
    }

    /**
     * Get popular trips (top rated)
     * @param {number} limit - Number of trips to return
     * @returns {Array} - Array of trip objects
     */
    getPopularTrips(limit = 5) {
        return [...this.trips]
            .sort((a, b) => b.rating - a.rating)
            .slice(0, limit);
    }

    /**
     * Get featured trips (limited seats, high rating)
     * @param {number} limit - Number of trips to return
     * @returns {Array} - Array of trip objects
     */
    getFeaturedTrips(limit = 5) {
        return [...this.trips]
            .filter(t => t.seatsRemaining <= 10 && t.rating >= 4.5)
            .sort((a, b) => b.rating - a.rating)
            .slice(0, limit);
    }

    // ========== Seat Management ==========
    
    /**
     * Check if trip has available seats
     * @param {number} tripId - Trip ID
     * @param {number} requiredSeats - Number of seats needed
     * @returns {boolean}
     */
    hasAvailableSeats(tripId, requiredSeats) {
        const trip = this.getTripById(tripId);
        if (!trip) return false;
        return trip.seatsRemaining >= requiredSeats;
    }

    /**
     * Get available seats for trip
     * @param {number} tripId - Trip ID
     * @returns {number} - Number of available seats
     */
    getAvailableSeats(tripId) {
        const trip = this.getTripById(tripId);
        return trip ? trip.seatsRemaining : 0;
    }
}