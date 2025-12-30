// ===============================================
// PriceCalculationService.js - Pricing & discounts
// Used by: BookingController, DashboardController
// ===============================================

export class PriceCalculationService {
    
    // ========== Price Formatting ==========
    static formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }
    
    // ========== Total Price Calculation with Group Discounts ==========
    static calculateTotalPrice(basePrice, travelers) {
        const subtotal = basePrice * travelers;
        let discountPercent = 0;
        
        // Group discounts
        if (travelers >= 10) {
            discountPercent = 20;
        } else if (travelers >= 6) {
            discountPercent = 15;
        } else if (travelers >= 4) {
            discountPercent = 10;
        } else if (travelers >= 2) {
            discountPercent = 5;
        }
        
        const discount = (subtotal * discountPercent) / 100;
        const total = subtotal - discount;
        
        return {
            subtotal,
            discount,
            discountPercent,
            total,
            perPerson: basePrice,
            travelers
        };
    }
    
    // ========== Refund Calculation Based on Cancellation Time ==========
    static calculateRefund(totalPrice, tripStartDate) {
        const now = new Date();
        const start = new Date(tripStartDate);
        const daysDiff = (start - now) / (1000 * 60 * 60 * 24);
        
        let refundPercentage = 0;
        let refundPolicy = '';
        
        if (daysDiff >= 30) {
            refundPercentage = 100;
            refundPolicy = 'Full refund (30+ days)';
        } else if (daysDiff >= 14) {
            refundPercentage = 75;
            refundPolicy = '75% refund (14-29 days)';
        } else if (daysDiff >= 7) {
            refundPercentage = 50;
            refundPolicy = '50% refund (7-13 days)';
        } else if (daysDiff >= 2) {
            refundPercentage = 25;
            refundPolicy = '25% refund (2-6 days)';
        } else {
            refundPercentage = 0;
            refundPolicy = 'No refund (less than 48 hours)';
        }
        
        return {
            refundAmount: (totalPrice * refundPercentage) / 100,
            refundPercentage,
            refundPolicy,
            daysUntilTrip: Math.floor(daysDiff),
            canCancel: daysDiff >= 2
        };
    }
    
    // ========== Cancellation Policy Check (48 hour rule) ==========
    static isCancellable(tripStartDate) {
        const now = new Date();
        const start = new Date(tripStartDate);
        const hoursDiff = (start - now) / (1000 * 60 * 60);
        return hoursDiff >= 48;
    }
    
    // ========== Get Discount Info (for display in UI) ==========
    static getDiscountInfo(travelers) {
        if (travelers >= 10) {
            return { percent: 20, message: '🎉 20% Group Discount Applied!' };
        } else if (travelers >= 6) {
            return { percent: 15, message: '🎉 15% Group Discount Applied!' };
        } else if (travelers >= 4) {
            return { percent: 10, message: '🎉 10% Group Discount Applied!' };
        } else if (travelers >= 2) {
            return { percent: 5, message: '🎉 5% Group Discount Applied!' };
        }
        return { percent: 0, message: 'Add more travelers for group discounts!' };
    }
    
    // ========== Price Breakdown for Booking Summary ==========
    static getPriceBreakdown(basePrice, travelers, additionalFees = {}) {
        const pricing = this.calculateTotalPrice(basePrice, travelers);
        
        const breakdown = {
            items: [
                {
                    label: `${travelers} × ${this.formatCurrency(basePrice)}`,
                    amount: pricing.subtotal
                }
            ],
            subtotal: pricing.subtotal,
            discounts: [],
            fees: [],
            total: pricing.total
        };
        
        // Add discount if applicable
        if (pricing.discount > 0) {
            breakdown.discounts.push({
                label: `Group Discount (${pricing.discountPercent}%)`,
                amount: -pricing.discount
            });
        }
        
        // Add additional fees if provided
        if (additionalFees.tax) {
            const taxAmount = (pricing.total * additionalFees.tax) / 100;
            breakdown.fees.push({
                label: `Tax (${additionalFees.tax}%)`,
                amount: taxAmount
            });
            breakdown.total += taxAmount;
        }
        
        if (additionalFees.serviceFee) {
            breakdown.fees.push({
                label: 'Service Fee',
                amount: additionalFees.serviceFee
            });
            breakdown.total += additionalFees.serviceFee;
        }
        
        return breakdown;
    }
    
    // ========== Calculate User Statistics ==========
    static calculateUserStats(bookings) {
        const totalBookings = bookings.length;
        const totalSpent = bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
        const totalTravelers = bookings.reduce((sum, b) => sum + (b.travelers || 0), 0);
        const averageBookingValue = totalBookings > 0 ? totalSpent / totalBookings : 0;
        
        const destinations = [...new Set(bookings.map(b => b.destination).filter(Boolean))];
        const favoriteDestination = destinations.length > 0 ? destinations[0] : 'None';
        
        // Calculate active vs completed bookings
        const now = new Date();
        const activeBookings = bookings.filter(b => 
            new Date(b.startDate) > now && b.status !== 'cancelled'
        ).length;
        
        const completedBookings = bookings.filter(b => 
            new Date(b.startDate) <= now && b.status !== 'cancelled'
        ).length;
        
        const cancelledBookings = bookings.filter(b => 
            b.status === 'cancelled'
        ).length;
        
        return {
            totalBookings,
            totalSpent,
            totalTravelers,
            averageBookingValue,
            uniqueDestinations: destinations.length,
            favoriteDestination,
            activeBookings,
            completedBookings,
            cancelledBookings,
            formattedTotalSpent: this.formatCurrency(totalSpent),
            formattedAverageValue: this.formatCurrency(averageBookingValue)
        };
    }
}