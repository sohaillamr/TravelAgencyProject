// Dashboard Views
import { UIHelper } from '../utils/UIHelper.js';

export const DashboardViews = {
    renderDashboard: (bookings, isCancellableFunc) => {
        // Calculate statistics
        const totalBookings = bookings.length;
        const totalSpent = bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
        const cancelledBookings = bookings.filter(b => b.status === 'cancelled').length;
        const upcomingBookings = bookings.filter(b => {
            const startDate = new Date(b.startDate);
            return startDate > new Date() && b.status !== 'cancelled';
        }).length;

        if (bookings.length === 0) {
            return `
                <div class="text-center py-16">
                    <i data-lucide="calendar-x" class="w-24 h-24 mx-auto text-gray-400 mb-4"></i>
                    <h2 class="text-2xl font-bold text-gray-800 mb-2">No Bookings Yet</h2>
                    <p class="text-gray-600 mb-6">Start exploring our amazing trips!</p>
                    <button id="navDiscover" class="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition">
                        Discover Trips
                    </button>
                </div>
            `;
        }

        return `
            <div class="mb-8">
                <h1 class="text-4xl font-bold text-white mb-2">My Bookings Dashboard</h1>
                <p class="text-white/80">Manage your upcoming adventures and track your travels</p>
            </div>

            <!-- Statistics Cards -->
            <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                <div class="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg p-6 shadow-lg">
                    <div class="flex items-center justify-between mb-4">
                        <div>
                            <p class="text-blue-100 text-sm mb-1">Total Bookings</p>
                            <p class="text-4xl font-bold">${totalBookings}</p>
                        </div>
                        <i data-lucide="plane" class="w-12 h-12 text-blue-200 opacity-50"></i>
                    </div>
                    <p class="text-blue-100 text-xs">Trips you've booked</p>
                </div>

                <div class="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-lg p-6 shadow-lg">
                    <div class="flex items-center justify-between mb-4">
                        <div>
                            <p class="text-purple-100 text-sm mb-1">Total Spent</p>
                            <p class="text-3xl font-bold">${UIHelper.formatCurrency(totalSpent)}</p>
                        </div>
                        <i data-lucide="dollar-sign" class="w-12 h-12 text-purple-200 opacity-50"></i>
                    </div>
                    <p class="text-purple-100 text-xs">Amount invested in adventures</p>
                </div>

                <div class="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg p-6 shadow-lg">
                    <div class="flex items-center justify-between mb-4">
                        <div>
                            <p class="text-green-100 text-sm mb-1">Upcoming</p>
                            <p class="text-4xl font-bold">${upcomingBookings}</p>
                        </div>
                        <i data-lucide="calendar" class="w-12 h-12 text-green-200 opacity-50"></i>
                    </div>
                    <p class="text-green-100 text-xs">Trips coming soon</p>
                </div>

                <div class="bg-gradient-to-br from-red-500 to-red-600 text-white rounded-lg p-6 shadow-lg">
                    <div class="flex items-center justify-between mb-4">
                        <div>
                            <p class="text-red-100 text-sm mb-1">Cancelled</p>
                            <p class="text-4xl font-bold">${cancelledBookings}</p>
                        </div>
                        <i data-lucide="x-circle" class="w-12 h-12 text-red-200 opacity-50"></i>
                    </div>
                    <p class="text-red-100 text-xs">Cancelled bookings</p>
                </div>
            </div>

            <div>
                <h2 class="text-2xl font-bold text-gray-800 mb-6">Your Bookings</h2>

            <div class="space-y-6">
                ${bookings.map(booking => {
                    const cancellable = isCancellableFunc(booking.startDate);
                    const status = booking.status || (cancellable ? 'active' : 'completed');
                    const statusColor = status === 'cancelled' ? 'red' : status === 'active' ? 'green' : 'gray';
                    
                    return `
                        <div class="bg-white rounded-lg shadow-md p-6 border-l-4 border-${statusColor}-500">
                            <div class="flex justify-between items-start mb-4">
                                <div>
                                    <h3 class="text-2xl font-bold text-gray-800">${booking.tripTitle}</h3>
                                    <div class="flex items-center text-gray-600 mt-2">
                                        <i data-lucide="map-pin" class="w-4 h-4 mr-2"></i>
                                        ${booking.destination}
                                    </div>
                                </div>
                                <div class="text-right">
                                    <div class="text-2xl font-bold text-blue-600">${UIHelper.formatCurrency(booking.totalPrice)}</div>
                                    <div class="text-sm px-3 py-1 rounded-full bg-${statusColor}-100 text-${statusColor}-800 font-semibold inline-block">${status.charAt(0).toUpperCase() + status.slice(1)}</div>
                                </div>
                            </div>

                            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                                <div>
                                    <div class="text-sm text-gray-600">Start Date</div>
                                    <div class="font-semibold">${UIHelper.formatDateShort(booking.startDate)}</div>
                                </div>
                                <div>
                                    <div class="text-sm text-gray-600">Travelers</div>
                                    <div class="font-semibold">${booking.travelers} person(s)</div>
                                </div>
                                <div>
                                    <div class="text-sm text-gray-600">Booking ID</div>
                                    <div class="font-semibold text-xs">${booking.id}</div>
                                </div>
                                <div>
                                    <div class="text-sm text-gray-600">Booked On</div>
                                    <div class="font-semibold text-sm">${booking.bookedDate ? UIHelper.formatDateShort(booking.bookedDate) : 'N/A'}</div>
                                </div>
                            </div>

                            <div class="mb-4">
                                <div class="text-sm font-medium text-gray-700 mb-2">Passengers:</div>
                                ${booking.passengers.map((p, i) => `
                                    <div class="text-sm text-gray-600">${i + 1}. ${p.name} - ${UIHelper.formatPhone(p.phone)}</div>
                                `).join('')}
                            </div>

                            <div class="flex space-x-3">
                                <button class="download-voucher flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center justify-center" data-booking='${JSON.stringify(booking).replace(/'/g, "&#39;")}'>
                                    <i data-lucide="download" class="w-4 h-4 mr-2"></i>
                                    Download Voucher
                                </button>
                                <button class="cancel-booking ${!cancellable || status === 'cancelled' ? 'opacity-50 cursor-not-allowed bg-gray-400' : 'bg-red-600 hover:bg-red-700'} text-white py-2 px-6 rounded-lg font-semibold transition" 
                                    data-booking-id="${booking.id}" ${!cancellable || status === 'cancelled' ? 'disabled' : ''}>
                                    ${status === 'cancelled' ? 'Cancelled' : cancellable ? 'Cancel Booking' : 'Non-Refundable'}
                                </button>
                            </div>
                            ${!cancellable && status !== 'cancelled' ? '<div class="text-xs text-red-600 mt-2">Cancellation available only 48+ hours before trip start</div>' : ''}
                        </div>
                    `;
                }).join('')}
            </div>
            </div>
        `;
    }
};