// ===============================================
// TripController - Handles Trip Browsing, Details, Filtering
// ===============================================

import { TripModel } from '../models/TripModel.js';
import { TripViews } from '../views/TripViews.js';
import { UIHelper } from '../utils/UIHelper.js';

export class TripController {
    constructor(router) {
        this.router = router;
        this.tripModel = new TripModel();
        this.filters = {
            search: '',
            type: 'all',
            minDuration: 3,
            maxDuration: 15,
            minPrice: 0,
            maxPrice: 5000,
            sortBy: 'rating'
        };
    }

    // ========== Discover/Browse View ==========
    
    showDiscover() {
        const container = document.getElementById('mainContainer');
        const nav = document.getElementById('mainNav');
        
        nav.classList.remove('nav-hidden');
        nav.classList.add('nav-visible');
        container.classList.add('with-nav');
        
        const isGuest = !this.router.currentUser;
        const trips = this.tripModel.getFilteredTrips(this.filters);
        
        container.innerHTML = TripViews.renderDiscover(trips, this.filters, isGuest);
        this.attachDiscoverListeners(isGuest);
    }

    attachDiscoverListeners(isGuest = false) {
        // Search input with debounce
        let searchTimeout;
        document.getElementById('searchInput')?.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                this.filters.search = e.target.value;
                this.showDiscover();
            }, 300);
        });

        // Type filter
        document.getElementById('typeFilter')?.addEventListener('change', (e) => {
            this.filters.type = e.target.value;
            this.showDiscover();
        });

        // Duration filter
        document.getElementById('durationFilter')?.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            this.filters.maxDuration = value;
            const displayElement = e.target.parentElement.querySelector('label span:last-child');
            if (displayElement) {
                displayElement.textContent = `${this.filters.minDuration}-${value} days`;
            }
        });

        document.getElementById('durationFilter')?.addEventListener('change', (e) => {
            this.filters.maxDuration = parseInt(e.target.value);
            this.showDiscover();
        });

        // Price filter
        document.getElementById('priceFilter')?.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            this.filters.maxPrice = value;
            const displayElement = e.target.parentElement.querySelector('label span:last-child');
            if (displayElement) {
                displayElement.textContent = `$${this.filters.minPrice} - $${value}`;
            }
        });

        document.getElementById('priceFilter')?.addEventListener('change', (e) => {
            this.filters.maxPrice = parseInt(e.target.value);
            this.showDiscover();
        });

        // Sort filter
        document.getElementById('sortFilter')?.addEventListener('change', (e) => {
            this.filters.sortBy = e.target.value;
            this.showDiscover();
        });

        // Reset filters
        document.querySelectorAll('#resetFilters').forEach(btn => {
            btn.addEventListener('click', () => {
                this.filters = {
                    search: '',
                    type: 'all',
                    minDuration: 3,
                    maxDuration: 15,
                    minPrice: 0,
                    maxPrice: 5000,
                    sortBy: 'rating'
                };
                this.showDiscover();
            });
        });

        // Trip card click
        document.querySelectorAll('.trip-card').forEach(card => {
            card.addEventListener('click', () => {
                const tripId = parseInt(card.dataset.tripId);
                this.router.navigate('tripDetails', { tripId });
            });
        });
    }

    // ========== Trip Details View ==========
    
    showTripDetails(tripId) {
        const container = document.getElementById('mainContainer');
        const nav = document.getElementById('mainNav');
        
        nav.classList.remove('nav-hidden');
        nav.classList.add('nav-visible');
        container.classList.add('with-nav');
        
        const trip = this.tripModel.getTripById(tripId);
        const isGuest = !this.router.currentUser;
        
        if (!trip) {
            container.innerHTML = TripViews.renderTripNotFound();
            this.attachTripNotFoundListeners();
            return;
        }
        
        container.innerHTML = TripViews.renderTripDetails(trip, isGuest);
        this.attachTripDetailsListeners(isGuest);
    }

    attachTripDetailsListeners(isGuest = false) {
        document.getElementById('backToDiscover')?.addEventListener('click', () => {
            this.router.navigate('discover');
        });

        document.getElementById('startBooking')?.addEventListener('click', () => {
            if (isGuest) {
                UIHelper.showToast('Please login to book this trip', 'info');
                this.router.navigate('login');
                return;
            }
            this.router.navigate('booking', { tripId: this.router.state.selectedTrip });
        });

        document.getElementById('goToLogin')?.addEventListener('click', () => {
            this.router.navigate('login');
        });
    }

    attachTripNotFoundListeners() {
        document.getElementById('backToDiscover')?.addEventListener('click', () => {
            this.router.navigate('discover');
        });
    }

    // ========== Helper Methods ==========
    
    resetFilters() {
        this.filters = {
            search: '',
            type: 'all',
            minDuration: 3,
            maxDuration: 15,
            minPrice: 0,
            maxPrice: 5000,
            sortBy: 'rating'
        };
    }
}