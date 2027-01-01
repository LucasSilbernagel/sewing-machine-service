import { describe, it, expect } from 'vitest';
import { calculateTotal, type ServicePricing } from '../src/utils/pricing';

describe('calculateTotal', () => {
  it('should calculate total with tax for a single service', () => {
    const services: ServicePricing[] = [
      { name: 'Basic Repair', basePrice: 50 },
    ];
    expect(calculateTotal(services, 0.1)).toBe(55);
  });

  it('should calculate total for multiple services', () => {
    const services: ServicePricing[] = [
      { name: 'Repair', basePrice: 50 },
      { name: 'Tuning', basePrice: 30 },
    ];
    expect(calculateTotal(services, 0.1)).toBe(88);
  });

  it('should return 0 for empty services list', () => {
    expect(calculateTotal([], 0.1)).toBe(0);
  });

  it('should handle zero tax rate', () => {
    const services: ServicePricing[] = [
      { name: 'Repair', basePrice: 100 },
    ];
    expect(calculateTotal(services, 0)).toBe(100);
  });
});
