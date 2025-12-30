// Trip Discovery and Details Views
import { TRIPS_DATABASE } from '../data.js';
import { UIHelper } from '../utils/UIHelper.js';

export const TripViews = {
    renderDiscover: (filters) => {
        const filtered = TRIPS_DATABASE.filter(trip => {
            const matchesSearch = trip.title.toLowerCase().includes(filters.search.toLowerCase()) ||
                                trip.destination.toLowerCase().includes(filters.search.toLowerCase());
            const matchesType = filters.type === 'all' || trip.type === filters.type;
            const matchesDuration = trip.duration >= filters.minDuration && trip.duration <= filters.maxDuration;
            const matchesPrice = trip.price >= filters.minPrice && trip.price <= filters.maxPrice;
            return matchesSearch && matchesType && matchesDuration && matchesPrice;
        });

        return `
            <div class="mb-8">
                <h1 class="text-4xl font-bold text-white mb-2">Discover Your Next Adventure</h1>
                <p class="text-white/80">Find the perfect trip from our curated collection</p>
            </div>

            <div class="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl p-8 mb-12 border border-white/20">
                <h3 class="text-xl font-bold text-gray-800 mb-6">Filter Your Adventure</h3>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div>
                        <label class="block text-sm font-bold text-gray-700 mb-3">🔍 Search</label>
                        <input type="text" id="searchInput" value="${filters.search}"
                            class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            placeholder="Destination or title...">
                    </div>
                    <div>
                        <label class="block text-sm font-bold text-gray-700 mb-3">🎫 Trip Type</label>
                        <select id="typeFilter" class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition">
                            <option value="all">All Types</option>
                            <option value="Adventure" ${filters.type === 'Adventure' ? 'selected' : ''}>Adventure</option>
                            <option value="Beach" ${filters.type === 'Beach' ? 'selected' : ''}>Beach</option>
                            <option value="Culture" ${filters.type === 'Culture' ? 'selected' : ''}>Culture</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-bold text-gray-700 mb-3">📅 Duration: ${filters.minDuration}-${filters.maxDuration} days</label>
                        <input type="range" id="durationFilter" min="3" max="15" value="${filters.maxDuration}" class="w-full cursor-pointer">
                    </div>
                    <div>
                        <label class="block text-sm font-bold text-gray-700 mb-3">💰 Max Price: $${filters.maxPrice}</label>
                        <input type="range" id="priceFilter" min="0" max="5000" step="100" value="${filters.maxPrice}" class="w-full cursor-pointer">
                    </div>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                ${filtered.map(trip => `
                    <div class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition cursor-pointer trip-card" data-trip-id="${trip.id}">
                        <div class="relative">
                            <img src="${trip.image}" alt="${trip.title}" class="w-full h-48 object-cover">
                            <div class="absolute top-4 right-4 bg-white px-3 py-1 rounded-full text-sm font-semibold flex items-center">
                                <i data-lucide="star" class="w-4 h-4 text-yellow-500 mr-1"></i>
                                ${trip.rating}
                            </div>
                            <div class="absolute top-4 left-4 bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-semibold">
                                ${trip.type}
                            </div>
                        </div>
                        <div class="p-6">
                            <h3 class="text-xl font-bold text-gray-800 mb-2">${trip.title}</h3>
                            <div class="flex items-center text-gray-600 mb-4">
                                <i data-lucide="map-pin" class="w-4 h-4 mr-2"></i>
                                ${trip.destination}
                            </div>
                            <div class="flex justify-between items-center">
                                <div>
                                    <div class="flex items-center text-gray-600 text-sm">
                                        <i data-lucide="calendar" class="w-4 h-4 mr-1"></i>
                                        ${trip.duration} days
                                    </div>
                                </div>
                                <div class="text-right">
                                    <div class="text-2xl font-bold text-blue-600">${UIHelper.formatCurrency(trip.price)}</div>
                                    <div class="text-xs text-gray-500">${trip.seatsRemaining} seats left</div>
                                </div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
            ${filtered.length === 0 ? '<div class="text-center py-12 text-gray-500">No trips found matching your filters.</div>' : ''}
        `;
    },

    renderTripDetails: (tripId) => {
        const trip = TRIPS_DATABASE.find(t => t.id === tripId);
        if (!trip) return '<div>Trip not found</div>';

        return `
            <button id="backToDiscover" class="mb-6 flex items-center text-blue-600 hover:text-blue-700">
                <i data-lucide="arrow-left" class="w-5 h-5 mr-2"></i>
                Back to Discover
            </button>

            <div class="bg-white rounded-lg shadow-lg overflow-hidden">
                <img src="${trip.image}" alt="${trip.title}" class="w-full h-96 object-cover">
                
                <div class="p-8 bg-white">
                    <div class="flex justify-between items-start mb-6">
                        <div>
                            <h1 class="text-5xl font-bold text-gray-900 mb-3">${trip.title}</h1>
                            <div class="flex items-center text-gray-700 text-lg font-semibold">
                                <i data-lucide="map-pin" class="w-6 h-6 mr-2 text-blue-600"></i>
                                ${trip.destination}
                            </div>
                        </div>
                        <div class="text-right bg-gradient-to-br from-blue-50 to-purple-50 p-6 rounded-xl">
                            <div class="text-4xl font-bold text-blue-600">${UIHelper.formatCurrency(trip.price)}</div>
                            <div class="text-sm text-gray-600 font-semibold mt-1">per person</div>
                        </div>
                    </div>

                    <div class="grid grid-cols-3 gap-4 mb-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-100">
                        <div class="text-center">
                            <i data-lucide="calendar" class="w-8 h-8 mx-auto mb-2 text-blue-600"></i>
                            <div class="font-bold text-gray-900 text-lg">${trip.duration} Days</div>
                            <div class="text-xs text-gray-600 mt-1">Duration</div>
                        </div>
                        <div class="text-center">
                            <i data-lucide="star" class="w-8 h-8 mx-auto mb-2 text-yellow-500"></i>
                            <div class="font-bold text-gray-900 text-lg">${trip.rating}</div>
                            <div class="text-xs text-gray-600 mt-1">Rating</div>
                        </div>
                        <div class="text-center">
                            <i data-lucide="users" class="w-8 h-8 mx-auto mb-2 text-green-600"></i>
                            <div class="font-bold text-gray-900 text-lg">${trip.seatsRemaining}</div>
                            <div class="text-xs text-gray-600 mt-1">Seats Left</div>
                        </div>
                    </div>

                    <div class="mb-8">
                        <h2 class="text-3xl font-bold text-gray-900 mb-6 flex items-center">
                            <i data-lucide="map" class="w-8 h-8 mr-3 text-blue-600"></i>
                            Day-by-Day Itinerary
                        </h2>
                        <div class="space-y-4">
                            ${trip.itinerary.map(item => `
                                <div class="flex gap-4">
                                    <div class="flex-shrink-0 w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 text-white rounded-full flex items-center justify-center font-bold text-lg shadow-lg">
                                        <span>Day<br>${item.day}</span>
                                    </div>
                                    <div class="flex-1 bg-gray-50 p-4 rounded-lg border-l-4 border-blue-600">
                                        <p class="text-gray-800 font-medium">${item.activity}</p>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <div>                            <h2 class="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                                <i data-lucide="check-circle" class="w-8 h-8 mr-3 text-green-600"></i>
                                What's Included
                            </h2>
                            <ul class="space-y-3">
                                ${trip.inclusions.map(inc => `
                                    <li class="flex items-start gap-3">
                                        <i data-lucide="check" class="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5"></i>
                                        <span class="text-gray-800 font-medium">${inc}</span>
                                    </li>
                                `).join('')}
                            </ul>
                        </div>
                        <div>
                            <h2 class="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                                <i data-lucide="x-circle" class="w-8 h-8 mr-3 text-red-600"></i>
                                What's Not Included
                            </h2>
                            <ul class="space-y-3">
                                ${trip.exclusions.map(exc => `
                                    <li class="flex items-start gap-3">
                                        <i data-lucide="x" class="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5"></i>
                                        <span class="text-gray-800 font-medium">${exc}</span>
                                    </li>
                                `).join('')}
                            </ul>
                        </div>
                    </div>                            <h3 class="text-xl font-bold text-gray-800 mb-3 flex items-center">
                                <i data-lucide="check-circle" class="w-5 h-5 mr-2 text-green-600"></i>
                                What's Included
                            </h3>
                            <ul class="space-y-2">
                                ${trip.inclusions.map(item => `
                                    <li class="flex items-start">
                                        <i data-lucide="check" class="w-5 h-5 mr-2 text-green-600 flex-shrink-0 mt-0.5"></i>
                                        <span>${item}</span>
                                    </li>
                                `).join('')}
                            </ul>
                        </div>
                        <div>
                            <h3 class="text-xl font-bold text-gray-800 mb-3 flex items-center">
                                <i data-lucide="x-circle" class="w-5 h-5 mr-2 text-red-600"></i>
                                What's Not Included
                            </h3>
                            <ul class="space-y-2">
                                ${trip.exclusions.map(item => `
                                    <li class="flex items-start">
                                        <i data-lucide="x" class="w-5 h-5 mr-2 text-red-600 flex-shrink-0 mt-0.5"></i>
                                        <span>${item}</span>
                                    </li>
                                `).join('')}
                            </ul>
                        </div>
                    </div>

                    <button id="startBooking" class="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold text-lg hover:bg-blue-700 transition">
                        Book This Trip Now
                    </button>
                </div>
            </div>
        `;
    }
};