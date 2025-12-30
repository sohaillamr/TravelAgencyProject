// ===============================================
// BookingController - Handles Booking Flow Management
// ===============================================

import { BookingModel } from '../models/BookingModel.js';
import { TripModel } from '../models/TripModel.js';
import { BookingViews } from '../views/BookingViews.js';
import { UIHelper } from '../utils/UIHelper.js';
import { VoucherService } from '../services/VoucherService.js';
import { ValidationService } from '../services/ValidationService.js';
import { DateService } from '../services/DateService.js';
import { PriceCalculationService } from '../services/PriceCalculator.js';

export class BookingController {
    constructor(router) {
        this.router = router;
        this.bookingModel = new BookingModel();
        this.tripModel = new TripModel();
        this.voucherService = new VoucherService();
        this.validationService = new ValidationService();
        this.dateService = new DateService();
        
        this.bookingStep = 0;
        this.bookingData = {
            travelers: 1,
            passengers: [],
            paymentInfo: {},
            startDate: null
        };
    }

    // ========== Show Booking Flow ==========
    
    showBooking(tripId) {
        const container = document.getElementById('mainContainer');
        const nav = document.getElementById('mainNav');
        
        // Check if user is logged in
        const isGuest = !this.router.currentUser;
        if (isGuest) {
            UIHelper.showToast('Please login to book trips', 'error');
            this.router.navigate('login');
            return;
        }
        
        nav.classList.remove('nav-hidden');
        nav.classList.add('nav-visible');
        container.classList.add('with-nav');
        
        const trip = this.tripModel.getTripById(tripId);
        if (!trip) {
            UIHelper.showToast('Trip not found', 'error');
            this.router.navigate('discover');
            return;
        }
        
        container.innerHTML = BookingViews.renderBooking(trip, this.bookingStep, this.bookingData);
        this.attachBookingListeners(trip);
    }

    attachBookingListeners(trip) {
        if (this.bookingStep === 0) {
            this.attachStep1Listeners(trip);
        } else if (this.bookingStep === 1) {
            this.attachStep2Listeners(trip);
        } else if (this.bookingStep === 2) {
            this.attachStep3Listeners(trip);
        }
    }

    // ========== Step 1: Trip Details & Travelers ==========
    
    attachStep1Listeners(trip) {
        const travelersInput = document.getElementById('travelersInput');
        const startDateInput = document.getElementById('startDateInput');
        
        document.getElementById('increaseTravelers')?.addEventListener('click', () => {
            const current = parseInt(travelersInput.value);
            if (current < trip.seatsRemaining) {
                travelersInput.value = current + 1;
                travelersInput.dispatchEvent(new Event('input'));
            }
        });

        document.getElementById('decreaseTravelers')?.addEventListener('click', () => {
            const current = parseInt(travelersInput.value);
            if (current > 1) {
                travelersInput.value = current - 1;
                travelersInput.dispatchEvent(new Event('input'));
            }
        });

        travelersInput?.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            this.bookingData.travelers = val;
            const priceCalc = PriceCalculationService.calculateTotalPrice(trip.price, val);
            
            document.getElementById('displayTravelers').textContent = val;
            document.getElementById('displaySubtotal').textContent = PriceCalculationService.formatCurrency(priceCalc.subtotal);
            document.getElementById('displayTotal').textContent = PriceCalculationService.formatCurrency(priceCalc.total);
            
            const discountDisplay = document.getElementById('displayDiscount');
            if (discountDisplay && priceCalc.discount > 0) {
                discountDisplay.textContent = `-${PriceCalculationService.formatCurrency(priceCalc.discount)}`;
            }
        });

        document.getElementById('nextStep')?.addEventListener('click', () => {
            const travelers = parseInt(travelersInput.value);
            const startDate = startDateInput.value;
            
            if (travelers < 1 || travelers > trip.seatsRemaining) {
                UIHelper.showToast(`Please select 1-${trip.seatsRemaining} travelers`, 'error');
                return;
            }
            
            if (!startDate) {
                UIHelper.showToast('Please select a start date', 'error');
                return;
            }
            
            const selectedDate = new Date(startDate);
            const minDate = this.dateService.getMinBookingDate();
            
            if (selectedDate < minDate) {
                UIHelper.showToast('Trip must start at least 7 days from now', 'error');
                return;
            }
            
            this.bookingData.startDate = startDate;
            this.bookingStep = 1;
            this.showBooking(trip.id);
        });
    }

    // ========== Step 2: Passenger Information ==========
    
    attachStep2Listeners(trip) {
        document.getElementById('prevStep')?.addEventListener('click', () => {
            this.bookingStep = 0;
            this.showBooking(trip.id);
        });

        document.getElementById('nextStep')?.addEventListener('click', () => {
            const passengers = [];
            const names = document.querySelectorAll('.passenger-name');
            const phones = document.querySelectorAll('.passenger-phone');
            const passports = document.querySelectorAll('.passenger-passport');
            const emergencies = document.querySelectorAll('.passenger-emergency');

            for (let i = 0; i < names.length; i++) {
                if (!names[i].value.trim()) {
                    UIHelper.showToast(`Please enter name for passenger ${i + 1}`, 'error');
                    return;
                }
                if (!phones[i].value.trim() || !this.validationService.validatePhone(phones[i].value)) {
                    UIHelper.showToast(`Please enter valid phone for passenger ${i + 1}`, 'error');
                    return;
                }
                passengers.push({
                    name: names[i].value.trim(),
                    phone: phones[i].value.trim(),
                    passport: passports[i].value.trim(),
                    emergency: emergencies[i].value.trim()
                });
            }

            this.bookingData.passengers = passengers;
            this.bookingStep = 2;
            this.showBooking(trip.id);
        });
    }

    // ========== Step 3: Payment ==========
    
    attachStep3Listeners(trip) {
        document.getElementById('prevStep')?.addEventListener('click', () => {
            this.bookingStep = 1;
            this.showBooking(trip.id);
        });

        // Card number formatting
        document.getElementById('cardNumber')?.addEventListener('input', (e) => {
            let val = e.target.value.replace(/\s/g, '');
            e.target.value = val.match(/.{1,4}/g)?.join(' ') || val;
        });

        // Expiry date formatting
        document.getElementById('expiryDate')?.addEventListener('input', (e) => {
            let val = e.target.value.replace(/\D/g, '');
            if (val.length >= 2) {
                e.target.value = val.slice(0, 2) + '/' + val.slice(2, 4);
            } else {
                e.target.value = val;
            }
        });

        document.getElementById('completeBooking')?.addEventListener('click', () => {
            this.handleCompleteBooking(trip);
        });
    }

    handleCompleteBooking(trip) {
        const cardNumber = document.getElementById('cardNumber').value;
        const expiry = document.getElementById('expiryDate').value;
        const cvv = document.getElementById('cvv').value;
        const cardName = document.getElementById('cardName').value.trim();

        // Validate payment info
        if (!cardName) {
            UIHelper.showToast('Please enter cardholder name', 'error');
            return;
        }

        if (!this.validationService.validateCard(cardNumber)) {
            UIHelper.showToast('Invalid card number', 'error');
            return;
        }

        if (!this.validationService.validateExpiry(expiry)) {
            UIHelper.showToast('Invalid or expired card', 'error');
            return;
        }

        if (!this.validationService.validateCVV(cvv)) {
            UIHelper.showToast('Invalid CVV', 'error');
            return;
        }

        // Create booking
        const booking = {
            id: 'BK' + Date.now(),
            tripId: trip.id,
            tripTitle: trip.title,
            destination: trip.destination,
            duration: trip.duration,
            startDate: this.bookingData.startDate,
            travelers: this.bookingData.travelers,
            passengers: this.bookingData.passengers,
            totalPrice: PriceCalculationService.calculateTotalPrice(trip.price, this.bookingData.travelers).total,
            bookedAt: new Date().toISOString(),
            userEmail: this.router.currentUser.email
        };

        // Save booking
        const result = this.bookingModel.createBooking(booking);
        
        if (!result.success) {
            UIHelper.showToast(result.message, 'error');
            return;
        }

        // Generate voucher
        this.voucherService.generateVoucher(booking, this.router.currentUser.name);

        // Reset booking state
        this.bookingStep = 0;
        this.bookingData = {
            travelers: 1,
            passengers: [],
            paymentInfo: {},
            startDate: null
        };

        UIHelper.showToast('Booking successful! Voucher downloaded.', 'success');
        this.router.navigate('dashboard');
    }

    // ========== Reset Booking ==========
    
    resetBooking() {
        this.bookingStep = 0;
        this.bookingData = {
            travelers: 1,
            passengers: [],
            paymentInfo: {},
            startDate: null
        };
    }
}