// ===============================================
// FilterService.js - Trip filtering & sorting
// ===============================================

export class FilterService {
    
    /**
     * Filter trips based on criteria
     * @param {array} trips - Array of trip objects
     * @param {object} filters - Filter criteria
     * @returns {array} - Filtered trips
     */
    static filterTrips(trips, filters) {
        return trips.filter(trip => {
            // Search filter
            const matchesSearch = 
                trip.title.toLowerCase().includes(filters.search.toLowerCase()) ||
                trip.destination.toLowerCase().includes(filters.search.toLowerCase()) ||
                trip.description.toLowerCase().includes(filters.search.toLowerCase());
            
            // Type filter
            const matchesType = filters.type === 'all' || trip.type === filters.type;
            
            // Duration filter
            const matchesDuration = 
                trip.duration >= filters.minDuration && 
                trip.duration <= filters.maxDuration;
            
            // Price filter
            const matchesPrice = 
                trip.price >= filters.minPrice && 
                trip.price <= filters.maxPrice;
            
            return matchesSearch && matchesType && matchesDuration && matchesPrice;
        });
    }
    
    /**
     * Sort trips by criteria
     * @param {array} trips - Array of trip objects
     * @param {string} sortBy - 'price-asc', 'price-desc', 'rating', 'duration'
     * @returns {array} - Sorted trips
     */
    static sortTrips(trips, sortBy) {
        const sorted = [...trips];
        
        switch (sortBy) {
            case 'price-asc':
                return sorted.sort((a, b) => a.price - b.price);
            case 'price-desc':
                return sorted.sort((a, b) => b.price - a.price);
            case 'rating':
                return sorted.sort((a, b) => b.rating - a.rating);
            case 'duration':
                return sorted.sort((a, b) => a.duration - b.duration);
            case 'name':
                return sorted.sort((a, b) => a.title.localeCompare(b.title));
            default:
                return sorted;
        }
    }
    
    /**
     * Filter trips by date availability
     * @param {array} trips - Array of trip objects
     * @param {string} startDate - Desired start date
     * @returns {array} - Available trips
     */
    static filterByAvailability(trips, startDate) {
        const requestedDate = new Date(startDate);
        const minDate = new Date();
        minDate.setDate(minDate.getDate() + 7);
        
        if (requestedDate < minDate) {
            return [];
        }
        
        return trips.filter(trip => trip.seatsRemaining > 0);
    }
    
    /**
     * Get popular trips (high rating and availability)
     * @param {array} trips - Array of trip objects
     * @param {number} limit - Maximum number of trips to return
     * @returns {array} - Popular trips
     */
    static getPopularTrips(trips, limit = 6) {
        return trips
            .filter(trip => trip.rating >= 4.5 && trip.seatsRemaining > 0)
            .sort((a, b) => b.rating - a.rating)
            .slice(0, limit);
    }
    
    /**
     * Get trips by type
     * @param {array} trips - Array of trip objects
     * @param {string} type - Trip type
     * @returns {array} - Filtered trips
     */
    static getTripsByType(trips, type) {
        if (type === 'all') return trips;
        return trips.filter(trip => trip.type === type);
    }
    
    /**
     * Get trips by destination
     * @param {array} trips - Array of trip objects
     * @param {string} destination - Destination name (partial match)
     * @returns {array} - Filtered trips
     */
    static getTripsByDestination(trips, destination) {
        return trips.filter(trip => 
            trip.destination.toLowerCase().includes(destination.toLowerCase())
        );
    }
    
    /**
     * Get trips by price range
     * @param {array} trips - Array of trip objects
     * @param {number} minPrice - Minimum price
     * @param {number} maxPrice - Maximum price
     * @returns {array} - Filtered trips
     */
    static getTripsByPriceRange(trips, minPrice, maxPrice) {
        return trips.filter(trip => 
            trip.price >= minPrice && trip.price <= maxPrice
        );
    }
    
    /**
     * Get trips by duration range
     * @param {array} trips - Array of trip objects
     * @param {number} minDuration - Minimum duration
     * @param {number} maxDuration - Maximum duration
     * @returns {array} - Filtered trips
     */
    static getTripsByDuration(trips, minDuration, maxDuration) {
        return trips.filter(trip => 
            trip.duration >= minDuration && trip.duration <= maxDuration
        );
    }
    
    /**
     * Search trips by query
     * @param {array} trips - Array of trip objects
     * @param {string} query - Search query
     * @returns {array} - Matching trips
     */
    static searchTrips(trips, query) {
        const lowerQuery = query.toLowerCase();
        return trips.filter(trip => 
            trip.title.toLowerCase().includes(lowerQuery) ||
            trip.destination.toLowerCase().includes(lowerQuery) ||
            trip.description.toLowerCase().includes(lowerQuery) ||
            trip.type.toLowerCase().includes(lowerQuery)
        );
    }
}