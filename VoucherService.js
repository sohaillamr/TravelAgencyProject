// ===============================================
// VoucherService.js - PDF voucher generation
// Used by: BookingController
// Dependencies: DateService, PriceCalculationService
// ===============================================

import { DateService } from './DateService.js';
import { PriceCalculationService } from './PriceCalculator.js';

export class VoucherService {
    
    /**
     * Generate PDF voucher for booking
     * @param {object} booking - Booking data
     * @param {string} userName - User's full name
     */
    static generateVoucher(booking, userName) {
        // Check if jsPDF is available
        if (!window.jspdf) {
            console.error('jsPDF library not loaded');
            throw new Error('PDF generation library not available');
        }
        
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // ========== Header Section ==========
        doc.setFillColor(59, 130, 246); // Blue
        doc.rect(0, 0, 210, 40, 'F');
        
        // Title
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont(undefined, 'bold');
        doc.text('TRAVEL BOOKING VOUCHER', 105, 20, { align: 'center' });
        
        doc.setFontSize(12);
        doc.setFont(undefined, 'normal');
        doc.text('TravelExplore - Your Adventure Awaits', 105, 30, { align: 'center' });
        
        // ========== Booking Details Section ==========
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(11);
        doc.setFont(undefined, 'bold');
        doc.text('BOOKING DETAILS', 20, 55);
        
        // Separator line
        doc.setDrawColor(200, 200, 200);
        doc.line(20, 58, 190, 58);
        
        doc.setFont(undefined, 'normal');
        doc.setFontSize(10);
        let yPos = 68;
        
        const endDate = DateService.calculateEndDate(booking.startDate, booking.duration || 7);
        
        const details = [
            { label: 'Booking ID:', value: booking.id },
            { label: 'Customer Name:', value: userName },
            { label: 'Trip Name:', value: booking.tripTitle },
            { label: 'Destination:', value: booking.destination },
            { label: 'Start Date:', value: DateService.formatDate(booking.startDate) },
            { label: 'End Date:', value: DateService.formatDate(endDate) },
            { label: 'Duration:', value: `${booking.duration || 7} days` },
            { label: 'Number of Travelers:', value: booking.travelers.toString() },
            { label: 'Total Amount Paid:', value: PriceCalculationService.formatCurrency(booking.totalPrice) }
        ];
        
        details.forEach(detail => {
            doc.setFont(undefined, 'bold');
            doc.text(detail.label, 20, yPos);
            doc.setFont(undefined, 'normal');
            doc.text(detail.value, 80, yPos);
            yPos += 8;
        });
        
        // ========== Passenger Details Section ==========
        yPos += 10;
        doc.setFont(undefined, 'bold');
        doc.setFontSize(11);
        doc.text('PASSENGER INFORMATION', 20, yPos);
        doc.setDrawColor(200, 200, 200);
        doc.line(20, yPos + 3, 190, yPos + 3);
        yPos += 13;
        
        doc.setFontSize(10);
        booking.passengers.forEach((passenger, index) => {
            // Check if we need a new page
            if (yPos > 250) {
                doc.addPage();
                yPos = 20;
            }
            
            doc.setFont(undefined, 'bold');
            doc.text(`Passenger ${index + 1}:`, 20, yPos);
            doc.setFont(undefined, 'normal');
            
            doc.text(`Name: ${passenger.name}`, 30, yPos + 6);
            doc.text(`Phone: ${passenger.phone}`, 30, yPos + 12);
            
            if (passenger.passport) {
                doc.text(`Passport: ${passenger.passport}`, 30, yPos + 18);
                yPos += 28;
            } else {
                yPos += 22;
            }
        });
        
        // ========== Important Information Section ==========
        yPos += 10;
        
        // Check if we need a new page
        if (yPos > 230) {
            doc.addPage();
            yPos = 20;
        }
        
        // Background box
        doc.setFillColor(255, 243, 205); // Light yellow
        doc.rect(15, yPos - 5, 180, 40, 'F');
        
        doc.setFontSize(11);
        doc.setFont(undefined, 'bold');
        doc.text('IMPORTANT INFORMATION', 20, yPos + 2);
        
        doc.setFont(undefined, 'normal');
        doc.setFontSize(9);
        yPos += 9;
        
        const importantInfo = [
            '• Please carry this voucher and a valid ID/Passport',
            '• Check-in time: 2 hours before departure',
            '• Cancellation: 48 hours before trip for refund eligibility',
            '• For queries, contact: support@travelexplore.com'
        ];
        
        importantInfo.forEach(info => {
            doc.text(info, 22, yPos);
            yPos += 6;
        });
        
        // ========== QR Code Placeholder (Optional) ==========
        // You could add a QR code here with booking ID
        // const qrCodeData = `BOOKING:${booking.id}`;
        
        // ========== Footer ==========
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text('Generated on: ' + DateService.formatDateTime(DateService.getCurrentDateTime()), 105, 285, { align: 'center' });
        doc.text('TravelExplore © 2025 - All Rights Reserved', 105, 290, { align: 'center' });
        
        // Save the PDF
        const filename = `TravelVoucher_${booking.id}_${Date.now()}.pdf`;
        doc.save(filename);
        
        return { success: true, filename };
    }
    
    /**
     * Generate voucher preview (returns data URL instead of downloading)
     * @param {object} booking - Booking data
     * @param {string} userName - User's full name
     * @returns {string} - Data URL of PDF
     */
    static generateVoucherPreview(booking, userName) {
        if (!window.jspdf) {
            console.error('jsPDF library not loaded');
            return null;
        }
        
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Same generation logic as generateVoucher...
        // (Simplified version for preview)
        
        doc.setFillColor(59, 130, 246);
        doc.rect(0, 0, 210, 40, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont(undefined, 'bold');
        doc.text('TRAVEL BOOKING VOUCHER', 105, 20, { align: 'center' });
        
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(12);
        doc.text(`Booking ID: ${booking.id}`, 20, 60);
        doc.text(`Customer: ${userName}`, 20, 70);
        doc.text(`Trip: ${booking.tripTitle}`, 20, 80);
        doc.text(`Destination: ${booking.destination}`, 20, 90);
        
        // Return as data URL for preview
        return doc.output('dataurlstring');
    }
    
    /**
     * Validate booking data before generating voucher
     * @param {object} booking - Booking data
     * @returns {object} - {valid: boolean, errors: array}
     */
    static validateBookingForVoucher(booking) {
        const errors = [];
        
        if (!booking) {
            errors.push('Booking data is required');
            return { valid: false, errors };
        }
        
        if (!booking.id) errors.push('Booking ID is missing');
        if (!booking.tripTitle) errors.push('Trip title is missing');
        if (!booking.destination) errors.push('Destination is missing');
        if (!booking.startDate) errors.push('Start date is missing');
        if (!booking.travelers) errors.push('Number of travelers is missing');
        if (!booking.passengers || booking.passengers.length === 0) {
            errors.push('Passenger information is missing');
        }
        if (!booking.totalPrice) errors.push('Total price is missing');
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
    
    /**
     * Get voucher filename
     * @param {object} booking - Booking data
     * @returns {string} - Filename
     */
    static getVoucherFilename(booking) {
        const timestamp = Date.now();
        return `TravelVoucher_${booking.id}_${timestamp}.pdf`;
    }
}