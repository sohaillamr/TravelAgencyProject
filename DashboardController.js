// ===============================================
// DashboardController - Handles User Dashboard
// ===============================================

import { BookingModel } from '../models/BookingModel.js';
import { DashboardViews } from '../views/DashboardViews.js';
import { UIHelper } from '../utils/UIHelper.js';
import { VoucherService } from '../services/VoucherService.js';

export class DashboardController {
    constructor(router) {
        this.router = router;
        this.bookingModel = new BookingModel();
        this.voucherService = new VoucherService();
    }

    // ========== Show Dashboard ==========
    
    showDashboard() {
        const container = document.getElementById('mainContainer');
        const nav = document.getElementById('mainNav');
        
        // Check if user is logged in
        const isGuest = !this.router.currentUser;
        if (isGuest) {
            UIHelper.showToast('Please login to view dashboard', 'error');
            this.router.navigate('login');
            return;
        }
        
        nav.classList.remove('nav-hidden');
        nav.classList.add('nav-visible');
        container.classList.add('with-nav');
        
        const userEmail = this.router.currentUser.email;
        const bookings = this.bookingModel.getUserBookings(userEmail);
        const stats = this.bookingModel.getUserStats(userEmail);
        
        container.innerHTML = DashboardViews.renderDashboard(bookings, stats);
        this.attachDashboardListeners();
    }

    // ========== Download Voucher ==========
    downloadVoucher(booking, userName) {
        try {
            VoucherService.generateVoucher(booking, userName);
            UIHelper.showToast('Voucher downloaded successfully!', 'success');
        } catch (error) {
            console.error('Error downloading voucher:', error);
            UIHelper.showToast('Error generating voucher: ' + error.message, 'error');
        }
    }

    attachDashboardListeners() {
        // Download voucher buttons
        document.querySelectorAll('.download-voucher').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const bookingData = e.currentTarget.dataset.booking;
                const booking = JSON.parse(bookingData.replace(/&#39;/g, "'"));
                VoucherService.generateVoucher(booking, this.router.currentUser.name);
                UIHelper.showToast('Voucher downloaded successfully!', 'success');
            });
        });

        // Cancel booking buttons
        document.querySelectorAll('.cancel-booking').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (btn.disabled) return;
                
                if (confirm('Are you sure you want to cancel this booking?')) {
                    const bookingId = e.currentTarget.dataset.bookingId;
                    const result = this.bookingModel.cancelBooking(bookingId, this.router.currentUser.email);
                    
                    if (result.success) {
                        UIHelper.showToast('Booking cancelled successfully', 'success');
                        this.showDashboard(); // Refresh
                    } else {
                        UIHelper.showToast(result.message, 'error');
                    }
                }
            });
        });
    }
}