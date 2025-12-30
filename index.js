// ===============================================
// services/index.js - Central export for all services
// Import this in your controllers
// ===============================================

// Export all services individually
export { ValidationService } from './ValidationService.js';
export { PriceCalculationService } from './PriceCalculator.js';
export { DateService } from './DateService.js';
export { VoucherService } from './VoucherService.js';
export { FilterService } from './FilterService.js';

// Also export as a unified object for convenience
import { ValidationService } from './ValidationService.js';
import { PriceCalculationService } from './PriceCalculator.js';
import { DateService } from './DateService.js';
import { VoucherService } from './VoucherService.js';
import { FilterService } from './FilterService.js';

export const Services = {
    Validation: ValidationService,
    Price: PriceCalculationService,
    Date: DateService,
    Voucher: VoucherService,
    Filter: FilterService
};

export default Services;