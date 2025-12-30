# TravelAgencyProject
Travel Explore & Booking System
1. Executive Summary
The Travel Explore & Booking System is a client-side web application designed to 
facilitate trip discovery, itinerary planning, and booking management. The system is built 
using a vanilla JavaScript MVC architecture, leveraging localStorage for data 
persistence to ensure a "zero-setup" environment.
2. Software Architecture Design
The application follows the MVC Pattern, organized into a modular directory structure to 
ensure maintainability and scalability.
2.1 Directory Structure & Component Roles
According to the system design:
• app.js: The main entry point that initializes the application and coordinates highlevel events.
• controllers/: The "Brain" of the app.
o AuthController.js: Handles logic for user login, registration, and session state.
o TripController.js: Manages trip browsing, detailed views, and filtering logic.
o BookingController.js: Coordinates the end-to-end booking flow.
o DashboardController.js: Manages the user's private dashboard and history.
• models/: The Data Layer.
o UserModel.js, TripModel.js, BookingModel.js: Handle CRUD (Create, Read, Update, Delete) operations for their respective entities.
o StorageModel.js: A base class that abstracts interactions with the browser's 
localStorage.
• services/: Specialized Business Logic.
o ValidationService.js: Centralizes all form and input validation.
o DateService.js: Utility for date calculations, specifically the 48-hour 
cancellation rule.
o VoucherService.js: Handles the generation of PDF booking vouchers.
• views/: The User Interface.
o Contains template-driven files (e.g., TripViews.js, BookingViews.js) that render 
the HTML based on data provided by controllers.
3. Core Functional Requirements
• Registration & Login: User authentication with profile management including 
name, phone, and optional passport info.
• Browse & Search: A card-based UI showing trip photos, duration, and price, 
with filters for trip type (Adventure, Beach, Culture) and duration (3-15 days).
• Trip Detail Page: Detailed day-by-day itinerary, price breakdown, and 
inclusions/exclusions.
• Booking & Payment: A simulated payment flow that collects passenger details 
and generates a PDF voucher.
• My Bookings: A status-tracking dashboard (Confirmed/Cancelled).
4. Business Rules & Logic
4.1 The 48-Hour Cancellation Rule
One of the primary architecture constraints is the cancellation logic:
• Rule: A booking can only be cancelled if the current time is more than 48 hours 
before the trip's departure date.
• Implementation: This logic is encapsulated in the DateService.js, which compares 
the trip's start timestamp against the current system time.
4.2 Data Persistence
Since no external database is used, the system implements a Mock-Database 
architecture:
• Static Data: Initial trip data is stored in data.js.
• Dynamic Data: User accounts and booking records are stored as JSON strings 
in the browser's localStorage
