// Booking Flow Views
import { TRIPS_DATABASE } from '../data.js';
import { UIHelper } from '../utils/UIHelper.js';
import { PriceCalculationService } from '../services/PriceCalculator.js';

export const BookingViews = {
    renderBooking: (tripId, step, bookingData) => {
        const trip = TRIPS_DATABASE.find(t => t.id === tripId);
        if (!trip) return '<div class="text-center py-16 text-red-600 font-bold text-2xl">Trip not found</div>';

        let content = '';

        if (step === 0) {
            content = BookingViews.renderStep1(trip, bookingData);
        } else if (step === 1) {
            content = BookingViews.renderStep2(trip, bookingData);
        } else if (step === 2) {
            content = BookingViews.renderStep3(trip, bookingData);
        }

        return content;
    },

    renderStep1: (trip, bookingData) => {
        const totalPrice = trip.price * bookingData.travelers;
        
        return `
            <div class="mb-8">
                <h1 class="text-4xl font-bold text-white mb-2">Book: ${trip.title}</h1>
                <p class="text-white/80">Step 1: Select Number of Travelers</p>
            </div>

            <div class="bg-white rounded-lg shadow-lg p-8 max-w-2xl">
                <div class="mb-8">
                    <label class="block text-lg font-bold text-gray-900 mb-3">Number of Travelers</label>
                    <div class="flex items-center gap-4">
                        <input type="number" id="travelersInput" min="1" max="${trip.seatsRemaining}" value="${bookingData.travelers}"
                            class="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white font-bold text-xl focus:ring-2 focus:ring-blue-500">
                        <span class="text-gray-700 font-semibold">Max: ${trip.seatsRemaining}</span>
                    </div>
                </div>

                <div class="bg-gradient-to-br from-blue-50 to-purple-50 p-6 rounded-lg border-2 border-blue-200 mb-8">
                    <h3 class="text-xl font-bold text-gray-900 mb-4">Price Breakdown</h3>
                    <div class="space-y-3">
                        <div class="flex justify-between text-lg">
                            <span class="text-gray-800">Price per person:</span>
                            <span class="font-bold text-gray-900">${UIHelper.formatCurrency(trip.price)}</span>
                        </div>
                        <div class="flex justify-between text-lg">
                            <span class="text-gray-800">Number of travelers:</span>
                            <span class="font-bold text-gray-900" id="displayTravelers">${bookingData.travelers}</span>
                        </div>
                        <div class="border-t-2 border-blue-300 pt-3">
                            <div class="flex justify-between text-2xl">
                                <span class="font-bold text-gray-900">Total:</span>
                                <span id="displayTotal" class="font-bold text-blue-600">${UIHelper.formatCurrency(totalPrice)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <button id="nextStep" class="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-lg font-bold hover:from-blue-700 hover:to-purple-700 transition text-lg flex items-center justify-center gap-2">
                    Continue to Passenger Details
                    <i data-lucide="arrow-right" class="w-5 h-5"></i>
                </button>
            </div>
        `;
    },

    renderStep2: (trip, bookingData) => {
        return `
            <div class="mb-8">
                <h1 class="text-4xl font-bold text-white mb-2">Book: ${trip.title}</h1>
                <p class="text-white/80">Step 2: Passenger Details</p>
            </div>

            <div class="bg-white rounded-lg shadow-lg p-8">
                <div class="mb-8">
                    <h2 class="text-2xl font-bold text-gray-900 mb-2">Enter Information for ${bookingData.travelers} Passenger(s)</h2>
                    <p class="text-gray-600">Please provide accurate details as per travel documents</p>
                </div>

                <div class="space-y-8" id="passengerForms">
                    ${Array.from({ length: bookingData.travelers }, (_, i) => `
                        <div class="border-2 border-blue-300 rounded-lg p-6 bg-gradient-to-br from-blue-50 to-white">
                            <h3 class="text-xl font-bold text-gray-900 mb-6 flex items-center">
                                <i data-lucide="user" class="w-6 h-6 mr-3 text-blue-600"></i>
                                Passenger ${i + 1}
                            </h3>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label class="block text-sm font-bold text-gray-900 mb-2">Full Name *</label>
                                    <input type="text" placeholder="First and Last Name" class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white font-semibold focus:ring-2 focus:ring-blue-500" data-passenger-field="passenger-${i}-name">
                                </div>
                                <div>
                                    <label class="block text-sm font-bold text-gray-900 mb-2">Phone Number *</label>
                                    <input type="tel" placeholder="+1 (555) 000-0000" class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white font-semibold focus:ring-2 focus:ring-blue-500" data-passenger-field="passenger-${i}-phone">
                                </div>
                                <div>
                                    <label class="block text-sm font-bold text-gray-900 mb-2">Passport Number *</label>
                                    <input type="text" placeholder="ABC1234567" class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white font-semibold focus:ring-2 focus:ring-blue-500" data-passenger-field="passenger-${i}-passport">
                                </div>
                                <div>
                                    <label class="block text-sm font-bold text-gray-900 mb-2">Emergency Contact</label>
                                    <input type="tel" placeholder="Contact number" class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white font-semibold focus:ring-2 focus:ring-blue-500" data-passenger-field="passenger-${i}-emergency">
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <div class="flex gap-4 mt-10">
                    <button id="backStep1" class="flex-1 px-6 py-4 bg-gray-300 text-gray-800 rounded-lg font-bold hover:bg-gray-400 transition flex items-center justify-center text-lg">
                        <i data-lucide="arrow-left" class="w-5 h-5 mr-2"></i>
                        Back
                    </button>
                    <button id="continueStep3" class="flex-1 px-6 py-4 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition flex items-center justify-center text-lg">
                        Continue to Payment
                        <i data-lucide="arrow-right" class="w-5 h-5 ml-2"></i>
                    </button>
                </div>
            </div>
        `;
    },

    renderStep3: (trip, bookingData) => {
        const totalPrice = PriceCalculationService.calculateTotalPrice(trip.price, bookingData.travelers).total;
        
        return `
            <div class="mb-8">
                <h1 class="text-4xl font-bold text-white mb-2">Book: ${trip.title}</h1>
                <p class="text-white/80">Step 3: Payment Details</p>
            </div>

            <div class="bg-white rounded-lg shadow-lg p-8">
                <div class="mb-8">
                    <h2 class="text-2xl font-bold text-gray-900 mb-2">Payment Information</h2>
                    <p class="text-gray-600">Enter your card details to complete the booking</p>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <!-- Payment Form -->
                    <div class="bg-gradient-to-br from-blue-50 to-white border-2 border-blue-200 rounded-lg p-6">
                        <h3 class="text-xl font-bold text-gray-900 mb-6 flex items-center">
                            <i data-lucide="credit-card" class="w-6 h-6 mr-2 text-blue-600"></i>
                            Card Details
                        </h3>
                        <div class="space-y-5">
                            <div>
                                <label class="block text-sm font-bold text-gray-900 mb-2">Cardholder Name *</label>
                                <input type="text" id="cardName" placeholder="Name on card" class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white font-semibold focus:ring-2 focus:ring-blue-500">
                            </div>
                            <div>
                                <label class="block text-sm font-bold text-gray-900 mb-2">Card Number *</label>
                                <input type="text" id="cardNumber" placeholder="1234 5678 9012 3456" maxlength="19" class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white font-semibold focus:ring-2 focus:ring-blue-500">
                            </div>
                            <div class="grid grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-sm font-bold text-gray-900 mb-2">Expiry Date *</label>
                                    <input type="text" id="expiryDate" placeholder="MM/YY" maxlength="5" class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white font-semibold focus:ring-2 focus:ring-blue-500">
                                </div>
                                <div>
                                    <label class="block text-sm font-bold text-gray-900 mb-2">CVV *</label>
                                    <input type="text" id="cvv" placeholder="123" maxlength="3" class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white font-semibold focus:ring-2 focus:ring-blue-500">
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Booking Summary -->
                    <div class="bg-gradient-to-br from-green-50 to-white border-2 border-green-200 rounded-lg p-6">
                        <h3 class="text-xl font-bold text-gray-900 mb-6 flex items-center">
                            <i data-lucide="check-circle" class="w-6 h-6 mr-2 text-green-600"></i>
                            Booking Summary
                        </h3>
                        <div class="space-y-4">
                            <div class="pb-4 border-b-2 border-gray-300">
                                <div class="text-sm text-gray-600 mb-1">Trip</div>
                                <div class="text-lg font-bold text-gray-900">${trip.title}</div>
                            </div>
                            <div class="pb-4 border-b-2 border-gray-300">
                                <div class="text-sm text-gray-600 mb-1">Destination</div>
                                <div class="text-lg font-bold text-gray-900">${trip.destination}</div>
                            </div>
                            <div class="pb-4 border-b-2 border-gray-300">
                                <div class="text-sm text-gray-600 mb-1">Duration</div>
                                <div class="text-lg font-bold text-gray-900">${trip.duration} Days</div>
                            </div>
                            <div class="pb-4 border-b-2 border-gray-300">
                                <div class="text-sm text-gray-600 mb-1">Number of Travelers</div>
                                <div class="text-lg font-bold text-gray-900">${bookingData.travelers}</div>
                            </div>
                            <div class="pb-4 border-b-2 border-gray-300">
                                <div class="text-sm text-gray-600 mb-1">Price per Person</div>
                                <div class="text-lg font-bold text-gray-900">${UIHelper.formatCurrency(trip.price)}</div>
                            </div>
                            <div class="pt-4 bg-green-100 p-4 rounded-lg">
                                <div class="text-sm text-gray-600 mb-1">Total Amount</div>
                                <div class="text-3xl font-bold text-green-600">${UIHelper.formatCurrency(totalPrice)}</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="flex gap-4 mt-10">
                    <button id="backStep2" class="flex-1 px-6 py-4 bg-gray-300 text-gray-800 rounded-lg font-bold hover:bg-gray-400 transition flex items-center justify-center text-lg">
                        <i data-lucide="arrow-left" class="w-5 h-5 mr-2"></i>
                        Back
                    </button>
                    <button id="completeBooking" class="flex-1 px-6 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-bold hover:from-green-700 hover:to-emerald-700 transition flex items-center justify-center text-lg">
                        <i data-lucide="check-circle" class="w-5 h-5 mr-2"></i>
                        Complete Booking
                    </button>
                </div>
            </div>
        `;
    }
};


export const BookingViews = {
    renderBooking: (tripId, step, bookingData) => {
        const trip = TRIPS_DATABASE.find(t => t.id === tripId);
        if (!trip) return '<div>Trip not found</div>';

        let content = '';

        if (step === 0) {
            content = BookingViews.renderStep1(trip, bookingData);
        } else if (step === 1) {
            content = BookingViews.renderStep2(trip, bookingData);
        } else if (step === 2) {
            content = BookingViews.renderStep3(trip, bookingData);
        }

        return content;
    },

    renderStep1: (trip, bookingData) => {
        return `
            <h2 class="text-3xl font-bold text-gray-800 mb-6">Book: ${trip.title}</h2>
            <div class="bg-white rounded-lg shadow-lg p-8">
                <h3 class="text-xl font-semibold mb-4">Step 1: Select Number of Travelers</h3>
                <div class="mb-6">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Number of Travelers</label>
                    <input type="number" id="travelersInput" min="1" max="${trip.seatsRemaining}" value="${bookingData.travelers}"
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                    <p class="text-xs text-gray-500 mt-1">Maximum ${trip.seatsRemaining} travelers</p>
                </div>
                <div class="bg-blue-50 p-4 rounded-lg mb-6">
                    <div class="flex justify-between mb-2">
                        <span>Price per person:</span>
                        <span class="font-semibold">${UIHelper.formatCurrency(trip.price)}</span>
                    </div>
                    <div class="flex justify-between mb-2">
                        <span>Travelers:</span>
                        <span class="font-semibold" id="displayTravelers">${bookingData.travelers}</span>
                    </div>
                    <div class="border-t border-blue-200 pt-2 mt-2">
                        <div class="flex justify-between text-lg font-bold">
                            <span>Total:</span>
                            <span id="displayTotal">${UIHelper.formatCurrency(trip.price * bookingData.travelers)}</span>
                        </div>
                    </div>
                </div>
                <button id="nextStep" class="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition">
                    Continue to Passenger Details
                </button>
            </div>
        `;
    },

    renderStep2: (trip, bookingData) => {
        return `
            <div class="bg-white rounded-lg shadow-lg p-8">
                <h2 class="text-3xl font-bold text-gray-900 mb-2">Step 2: Passenger Details</h2>
                <p class="text-gray-600 mb-8">Enter information for ${bookingData.travelers} passenger(s)</p>

                <div class="space-y-8" id="passengerForms">
                    ${Array.from({ length: bookingData.travelers }, (_, i) => `
                        <div class="border-2 border-gray-300 rounded-lg p-6 bg-gray-50">
                            <h3 class="text-xl font-bold text-gray-800 mb-6 flex items-center">
                                <i data-lucide="user" class="w-6 h-6 mr-2 text-blue-600"></i>
                                Passenger ${i + 1}
                            </h3>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label class="block text-sm font-bold text-gray-800 mb-2">Full Name *</label>
                                    <input type="text" placeholder="First and Last Name" class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white font-medium" data-passenger-field="passenger-${i}-name">
                                </div>
                                <div>
                                    <label class="block text-sm font-bold text-gray-800 mb-2">Phone Number *</label>
                                    <input type="tel" placeholder="+1 (555) 000-0000" class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white font-medium" data-passenger-field="passenger-${i}-phone">
                                </div>
                                <div>
                                    <label class="block text-sm font-bold text-gray-800 mb-2">Passport Number *</label>
                                    <input type="text" placeholder="ABC1234567" class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white font-medium" data-passenger-field="passenger-${i}-passport">
                                </div>
                                <div>
                                    <label class="block text-sm font-bold text-gray-800 mb-2">Emergency Contact</label>
                                    <input type="tel" placeholder="Contact number" class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white font-medium" data-passenger-field="passenger-${i}-emergency">
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <div class="flex gap-4 mt-10">
                    <button id="backStep1" class="flex-1 px-6 py-3 bg-gray-300 text-gray-800 rounded-lg font-bold hover:bg-gray-400 transition flex items-center justify-center">
                        <i data-lucide="arrow-left" class="w-5 h-5 mr-2"></i>
                        Back
                    </button>
                    <button id="continueStep3" class="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition flex items-center justify-center">
                        Continue to Payment
                        <i data-lucide="arrow-right" class="w-5 h-5 ml-2"></i>
                    </button>
                </div>
            </div>
        `;
    },
        const forms = Array.from({ length: bookingData.travelers }, (_, i) => `
            <div class="mb-6 p-6 bg-gray-50 rounded-lg">
                <h4 class="font-semibold text-lg mb-4">Passenger ${i + 1}</h4>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input type="text" placeholder="Full Name" class="passenger-name px-4 py-2 border border-gray-300 rounded-lg" required>
                    <input type="tel" placeholder="Phone Number" class="passenger-phone px-4 py-2 border border-gray-300 rounded-lg" required>
                    <input type="text" placeholder="Passport Number" class="passenger-passport px-4 py-2 border border-gray-300 rounded-lg" required>
                    <input type="text" placeholder="Emergency Contact" class="passenger-emergency px-4 py-2 border border-gray-300 rounded-lg" required>
                </div>
            </div>
        `).join('');

        return `
            <h2 class="text-3xl font-bold text-gray-800 mb-6">Book: ${trip.title}</h2>
            <div class="bg-white rounded-lg shadow-lg p-8">
                <h3 class="text-xl font-semibold mb-4">Step 2: Passenger Information</h3>
                ${forms}
                <div class="flex space-x-4">
                    <button id="prevStep" class="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400 transition">
                        Back
                    </button>
                    <button id="nextStep" class="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition">
                        Continue to Payment
                    </button>
                </div>
            </div>
        `;
    },

    renderStep3: (trip, bookingData) => {
        const totalPrice = PriceCalculationService.calculateTotalPrice(trip.price, bookingData.travelers).total;
        
        return `
            <div class="bg-white rounded-lg shadow-lg p-8">
                <h2 class="text-3xl font-bold text-gray-900 mb-2">Step 3: Payment Details</h2>
                <p class="text-gray-600 mb-8">Total Amount: <span class="text-3xl font-bold text-blue-600">${formatCurrency(totalPrice)}</span></p>

                <div class="bg-blue-50 border-2 border-blue-300 rounded-lg p-6 mb-8">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label class="block text-sm font-bold text-gray-800 mb-2">Cardholder Name *</label>
                            <input type="text" id="cardName" placeholder="Name on card" class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white font-medium">
                        </div>
                        <div>
                            <label class="block text-sm font-bold text-gray-800 mb-2">Card Number *</label>
                            <input type="text" id="cardNumber" placeholder="1234 5678 9012 3456" maxlength="19" class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white font-medium">
                        </div>
                        <div>
                            <label class="block text-sm font-bold text-gray-800 mb-2">Expiry Date *</label>
                            <input type="text" id="expiryDate" placeholder="MM/YY" maxlength="5" class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white font-medium">
                        </div>
                        <div>
                            <label class="block text-sm font-bold text-gray-800 mb-2">CVV *</label>
                            <input type="text" id="cvv" placeholder="123" maxlength="3" class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-900 bg-white font-medium">
                        </div>
                    </div>
                </div>

                <div class="bg-gray-100 rounded-lg p-6 mb-8">
                    <h3 class="text-lg font-bold text-gray-900 mb-4">Booking Summary</h3>
                    <div class="space-y-3 text-gray-800">
                        <div class="flex justify-between font-medium">
                            <span>Trip:</span>
                            <span class="font-bold">${trip.title}</span>
                        </div>
                        <div class="flex justify-between font-medium">
                            <span>Travelers:</span>
                            <span class="font-bold">${bookingData.travelers}</span>
                        </div>
                        <div class="flex justify-between font-medium">
                            <span>Price per person:</span>
                            <span class="font-bold">${formatCurrency(trip.price)}</span>
                        </div>
                        <div class="border-t-2 border-gray-300 pt-3 flex justify-between text-xl">
                            <span class="font-bold">Total:</span>
                            <span class="text-blue-600 font-bold">${formatCurrency(totalPrice)}</span>
                        </div>
                    </div>
                </div>

                <div class="flex gap-4">
                    <button id="backStep2" class="flex-1 px-6 py-4 bg-gray-300 text-gray-800 rounded-lg font-bold hover:bg-gray-400 transition flex items-center justify-center text-lg">
                        <i data-lucide="arrow-left" class="w-5 h-5 mr-2"></i>
                        Back
                    </button>
                    <button id="completeBooking" class="flex-1 px-6 py-4 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition flex items-center justify-center text-lg">
                        <i data-lucide="check-circle" class="w-5 h-5 mr-2"></i>
                        Complete Booking
                    </button>
                </div>
            </div>
        `;
    },
        return `
            <h2 class="text-3xl font-bold text-gray-800 mb-6">Book: ${trip.title}</h2>
            <div class="bg-white rounded-lg shadow-lg p-8">
                <h3 class="text-xl font-semibold mb-4">Step 3: Payment Information</h3>
                <div class="mb-6">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
                    <input type="text" id="cardNumber" placeholder="1234 5678 9012 3456" maxlength="19"
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                </div>
                <div class="grid grid-cols-2 gap-4 mb-6">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                        <input type="text" id="expiryDate" placeholder="MM/YY" maxlength="5"
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                        <input type="text" id="cvv" placeholder="123" maxlength="3"
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                    </div>
                </div>
                <div class="bg-green-50 p-6 rounded-lg mb-6">
                    <h4 class="font-semibold text-lg mb-4">Booking Summary</h4>
                    <div class="space-y-2">
                        <div class="flex justify-between">
                            <span>Trip:</span>
                            <span class="font-semibold">${trip.title}</span>
                        </div>
                        <div class="flex justify-between">
                            <span>Travelers:</span>
                            <span class="font-semibold">${bookingData.travelers}</span>
                        </div>
                        <div class="flex justify-between text-xl font-bold border-t pt-2">
                            <span>Total Amount:</span>
                            <span class="text-green-600">${UIHelper.formatCurrency(trip.price * bookingData.travelers)}</span>
                        </div>
                    </div>
                </div>
                <div class="flex space-x-4">
                    <button id="prevStep" class="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400 transition">
                        Back
                    </button>
                    <button id="completeBooking" class="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition">
                        Complete Payment
                    </button>
                </div>
            </div>
        `;
    }
};