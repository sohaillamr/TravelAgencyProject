// Application Entry Point
import { Router } from './router.js';

console.log('App.js loaded, initializing...');

// Initialize the application
async function init() {
    try {
        console.log('Creating Router...');
        const router = new Router();
        
        console.log('Calling router.init()...');
        router.init();
        
        console.log('Travel Booking System initialized successfully!');
        console.log('TravelExplore Application is now running...');
    } catch (error) {
        console.error('FATAL ERROR during initialization:', error);
        console.error('Stack:', error.stack);
        document.body.innerHTML = `<div style="color: red; padding: 40px; font-family: monospace;"><h2>Error: ${error.message}</h2><p>Check console for details</p></div>`;
    }
}

// Check if DOM is already loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    // DOM is already loaded
    init();
}