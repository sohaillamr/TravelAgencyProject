// Router - Main Application Router
import { AuthController } from './controllers/AuthController.js';
import { TripController } from './controllers/TripController.js';
import { BookingController } from './controllers/BookingController.js';
import { DashboardController } from './controllers/DashboardController.js';
import { Constants } from './utils/Constants.js';
import { UIHelper } from './utils/UIHelper.js';
import { AuthViews } from './views/AuthViews.js';
import { TripViews } from './views/TripViews.js';
import { BookingViews } from './views/BookingViews.js';
import { DashboardViews } from './views/DashboardViews.js';

export class Router {
    constructor() {
        this.state = {
            currentUser: null,
            currentView: Constants.VIEWS.LOGIN,
            selectedTrip: null,
            bookingStep: 0,
            filters: { ...Constants.DEFAULT_FILTERS },
            bookingData: {
                travelers: 1,
                passengers: [],
                paymentInfo: {}
            }
        };

        // Initialize controllers (pass router reference)
        this.authController = new AuthController(this);
        this.tripController = new TripController(this);
        this.bookingController = new BookingController(this);
        this.dashboardController = new DashboardController(this);
    }

    render() {
        const container = document.getElementById('mainContainer');
        const nav = document.getElementById('mainNav');
        const userSection = document.getElementById('navUserSection');
        const guestSection = document.getElementById('navGuestSection');
        
        if (!container) return;

        // Show/hide navigation based on view
        const isAuthPage = this.state.currentView === Constants.VIEWS.LOGIN || 
                          this.state.currentView === Constants.VIEWS.REGISTER;
        
        if (nav) {
            if (isAuthPage) {
                nav.classList.add('nav-hidden');
                nav.classList.remove('nav-visible');
            } else {
                nav.classList.remove('nav-hidden');
                nav.classList.add('nav-visible');
            }
        }

        // Show/hide user sections
        if (userSection && guestSection) {
            if (this.state.currentUser) {
                userSection.style.display = 'flex';
                guestSection.style.display = 'none';
            } else {
                userSection.style.display = 'none';
                guestSection.style.display = 'flex';
            }
        }

        // Render appropriate view
        switch(this.state.currentView) {
            case Constants.VIEWS.LOGIN:
                container.innerHTML = AuthViews.renderLogin();
                this.attachLoginListeners();
                break;
            
            case Constants.VIEWS.REGISTER:
                container.innerHTML = AuthViews.renderRegister();
                this.attachRegisterListeners();
                break;
            
            case Constants.VIEWS.DISCOVER:
                container.innerHTML = TripViews.renderDiscover(this.state.filters);
                this.attachDiscoverListeners();
                break;
            
            case Constants.VIEWS.TRIP_DETAILS:
                container.innerHTML = TripViews.renderTripDetails(this.state.selectedTrip);
                this.attachTripDetailsListeners();
                break;
            
            case Constants.VIEWS.BOOKING:
                container.innerHTML = BookingViews.renderBooking(
                    this.state.selectedTrip, 
                    this.state.bookingStep, 
                    this.state.bookingData
                );
                this.attachBookingListeners();
                break;
            
            case Constants.VIEWS.DASHBOARD:
                // Get bookings from BookingModel
                const userEmail = this.state.currentUser?.email;
                const bookings = userEmail ? this.dashboardController.bookingModel.getUserBookings(userEmail) : [];
                const isCancellableFunc = (startDate) => {
                    const hoursUntilStart = (new Date(startDate) - new Date()) / (1000 * 60 * 60);
                    return hoursUntilStart > Constants.BUSINESS_RULES.CANCELLATION_HOURS;
                };
                container.innerHTML = DashboardViews.renderDashboard(bookings, isCancellableFunc);
                this.attachDashboardListeners();
                break;
        }

        // Update user greeting
        if (this.state.currentUser) {
            const greeting = document.getElementById('userGreeting');
            if (greeting) {
                greeting.textContent = `Hello, ${this.state.currentUser.name}!`;
            }
        }

        // Refresh Lucide icons
        UIHelper.refreshIcons();
        UIHelper.scrollToTop();
    }

    // Login listeners
    attachLoginListeners() {
        const form = document.getElementById('loginForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const email = document.getElementById('loginEmail').value;
                const password = document.getElementById('loginPassword').value;

                const result = this.authController.userModel.login(email, password);
                
                if (result.success) {
                    this.state.currentUser = result.user;
                    this.state.currentView = Constants.VIEWS.DISCOVER;
                    this.render();
                } else {
                    UIHelper.showToast(result.message, 'error');
                }
            });
        }

        const goToRegister = document.getElementById('goToRegister');
        if (goToRegister) {
            goToRegister.addEventListener('click', () => {
                this.state.currentView = Constants.VIEWS.REGISTER;
                this.render();
            });
        }
    }

    // Register listeners
    attachRegisterListeners() {
        const form = document.getElementById('registerForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = document.getElementById('registerName').value;
                const email = document.getElementById('registerEmail').value;
                const password = document.getElementById('registerPassword').value;
                const confirmPassword = document.getElementById('registerConfirmPassword').value;

                // Validate password match
                if (password !== confirmPassword) {
                    UIHelper.showToast(Constants.MESSAGES.ERROR.PASSWORD_MISMATCH, 'error');
                    return;
                }

                const result = this.authController.userModel.register(name, email, password);
                
                if (result.success) {
                    this.state.currentUser = result.user;
                    UIHelper.showToast(Constants.MESSAGES.SUCCESS.REGISTRATION, 'success');
                    this.state.currentView = Constants.VIEWS.DISCOVER;
                    this.render();
                } else {
                    UIHelper.showToast(result.message, 'error');
                }
            });
        }

        const goToLogin = document.getElementById('goToLogin');
        if (goToLogin) {
            goToLogin.addEventListener('click', () => {
                this.state.currentView = Constants.VIEWS.LOGIN;
                this.render();
            });
        }
    }

    // Discover page listeners
    attachDiscoverListeners() {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', UIHelper.debounce((e) => {
                this.state.filters.search = e.target.value;
                this.render();
            }, 300));
        }

        const typeFilter = document.getElementById('typeFilter');
        if (typeFilter) {
            typeFilter.addEventListener('change', (e) => {
                this.state.filters.type = e.target.value;
                this.render();
            });
        }

        const durationFilter = document.getElementById('durationFilter');
        if (durationFilter) {
            durationFilter.addEventListener('input', (e) => {
                this.state.filters.maxDuration = parseInt(e.target.value);
                this.render();
            });
        }

        const priceFilter = document.getElementById('priceFilter');
        if (priceFilter) {
            priceFilter.addEventListener('input', (e) => {
                this.state.filters.maxPrice = parseInt(e.target.value);
                this.render();
            });
        }

        document.querySelectorAll('.trip-card').forEach(card => {
            card.addEventListener('click', () => {
                this.state.selectedTrip = parseInt(card.dataset.tripId);
                this.state.currentView = Constants.VIEWS.TRIP_DETAILS;
                this.render();
            });
        });
    }

    // Trip details listeners
    attachTripDetailsListeners() {
        const backBtn = document.getElementById('backToDiscover');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.state.currentView = Constants.VIEWS.DISCOVER;
                this.render();
            });
        }

        const startBookingBtn = document.getElementById('startBooking');
        if (startBookingBtn) {
            startBookingBtn.addEventListener('click', () => {
                // Check if user is logged in
                if (!this.state.currentUser) {
                    UIHelper.showToast('Please login to book a trip', 'warning');
                    this.state.currentView = Constants.VIEWS.LOGIN;
                    this.render();
                    return;
                }
                this.state.currentView = Constants.VIEWS.BOOKING;
                this.state.bookingStep = 0;
                this.state.bookingData = { travelers: 1, passengers: [], paymentInfo: {} };
                this.render();
            });
        }
    }

    // Booking listeners
    attachBookingListeners() {
        if (this.state.bookingStep === 0) {
            this.attachBookingStep1Listeners();
        } else if (this.state.bookingStep === 1) {
            this.attachBookingStep2Listeners();
        } else if (this.state.bookingStep === 2) {
            this.attachBookingStep3Listeners();
        }
    }

    attachBookingStep1Listeners() {
        const travelersInput = document.getElementById('travelersInput');
        if (travelersInput) {
            travelersInput.addEventListener('input', (e) => {
                const val = parseInt(e.target.value);
                this.state.bookingData.travelers = val;
                
                const result = this.bookingController.updateTravelerCount(this.state.selectedTrip, val);
                if (result.success) {
                    const displayTravelers = document.getElementById('displayTravelers');
                    const displayTotal = document.getElementById('displayTotal');
                    if (displayTravelers) displayTravelers.textContent = val;
                    if (displayTotal) displayTotal.textContent = UIHelper.formatCurrency(result.total);
                }
            });
        }

        const nextBtn = document.getElementById('nextStep');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                this.state.bookingStep = 1;
                this.render();
            });
        }
    }

    attachBookingStep2Listeners() {
        const prevBtn = document.getElementById('prevStep');
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                this.state.bookingStep = 0;
                this.render();
            });
        }

        const nextBtn = document.getElementById('nextStep');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                const passengers = [];
                const names = document.querySelectorAll('.passenger-name');
                const phones = document.querySelectorAll('.passenger-phone');
                const passports = document.querySelectorAll('.passenger-passport');
                const emergencies = document.querySelectorAll('.passenger-emergency');

                for (let i = 0; i < names.length; i++) {
                    if (!names[i].value || !phones[i].value) {
                        UIHelper.alert(Constants.MESSAGES.ERROR.INCOMPLETE_DETAILS);
                        return;
                    }
                    passengers.push({
                        name: names[i].value,
                        phone: phones[i].value,
                        passport: passports[i].value,
                        emergency: emergencies[i].value
                    });
                }

                this.state.bookingData.passengers = passengers;
                this.state.bookingStep = 2;
                this.render();
            });
        }
    }

    attachBookingStep3Listeners() {
        const prevBtn = document.getElementById('prevStep');
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                this.state.bookingStep = 1;
                this.render();
            });
        }

        // Format card number input
        const cardNumber = document.getElementById('cardNumber');
        if (cardNumber) {
            cardNumber.addEventListener('input', (e) => {
                let val = e.target.value.replace(/\s/g, '');
                e.target.value = val.match(/.{1,4}/g)?.join(' ') || val;
            });
        }

        // Format expiry date input
        const expiryDate = document.getElementById('expiryDate');
        if (expiryDate) {
            expiryDate.addEventListener('input', (e) => {
                let val = e.target.value.replace(/\D/g, '');
                if (val.length >= 2) {
                    e.target.value = val.slice(0, 2) + '/' + val.slice(2, 4);
                } else {
                    e.target.value = val;
                }
            });
        }

        const completeBtn = document.getElementById('completeBooking');
        if (completeBtn) {
            completeBtn.addEventListener('click', () => {
                const cardNum = document.getElementById('cardNumber').value;
                const expiry = document.getElementById('expiryDate').value;
                const cvv = document.getElementById('cvv').value;

                // Call the booking controller to handle completion
                this.bookingController.handleCompleteBooking(
                    this.state.selectedTrip
                );

                // The controller will handle navigation after success
                }
            });
        }
    }

    // Dashboard listeners
    attachDashboardListeners() {
        document.querySelectorAll('.download-voucher').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const booking = JSON.parse(e.currentTarget.dataset.booking.replace(/&#39;/g, "'"));
                this.dashboardController.downloadVoucher(booking, this.state.currentUser.name);
            });
        });

        document.querySelectorAll('.cancel-booking').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (btn.disabled) return;
                
                if (UIHelper.confirm(Constants.MESSAGES.CONFIRM.CANCEL_BOOKING)) {
                    const bookingId = e.currentTarget.dataset.bookingId;
                    const result = this.dashboardController.cancelBooking(bookingId);
                    if (result.success) {
                        this.render();
                    }
                }
            });
        });
    }

    // Navigation listeners
    attachNavigationListeners() {
        const navDiscover = document.getElementById('navDiscover');
        if (navDiscover) {
            navDiscover.addEventListener('click', () => {
                this.state.currentView = Constants.VIEWS.DISCOVER;
                this.state.selectedTrip = null;
                this.render();
            });
        }

        const navDashboard = document.getElementById('navDashboard');
        if (navDashboard) {
            navDashboard.addEventListener('click', () => {
                this.state.currentView = Constants.VIEWS.DASHBOARD;
                this.render();
            });
        }

        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                if (UIHelper.confirm(Constants.MESSAGES.CONFIRM.LOGOUT)) {
                    this.authController.userModel.logout();
                    this.state.currentUser = null;
                    this.state.currentView = Constants.VIEWS.LOGIN;
                    this.render();
                }
            });
        }

        const navLoginBtn = document.getElementById('navLoginBtn');
        if (navLoginBtn) {
            navLoginBtn.addEventListener('click', () => {
                this.state.currentView = Constants.VIEWS.LOGIN;
                this.render();
            });
        }
    }

    // Initialize application
    init() {
        try {
            console.log('Router.init() called');
            console.log('Getting current user...');
            const currentUser = this.authController.userModel.getCurrentUser();
            console.log('Current user:', currentUser);
            
            if (currentUser) {
                this.state.currentUser = currentUser;
                this.state.currentView = Constants.VIEWS.DISCOVER;
            } else {
                // Show Discover page for guests (not login page)
                this.state.currentView = Constants.VIEWS.DISCOVER;
            }
            
            console.log('Attaching navigation listeners...');
            this.attachNavigationListeners();
            
            console.log('Rendering...');
            this.render();
            
            console.log('Router initialization complete!');
        } catch (error) {
            console.error('FATAL ERROR in Router.init():', error);
            console.error('Stack:', error.stack);
            throw error;
        }
    }
}