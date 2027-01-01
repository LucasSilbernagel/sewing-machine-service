import { describe, it, expect } from 'vitest';

describe('project setup', () => {
  it('should have a working test runner', () => {
    expect(1 + 1).toBe(2);
  });

  it('should validate string operations', () => {
    const greeting = 'Sewing Machine Service';
    expect(greeting).toContain('Sewing');
    expect(greeting.length).toBeGreaterThan(0);
  });

  it('should validate array operations', () => {
    const services = ['repair', 'maintenance', 'tuning'];
    expect(services).toHaveLength(3);
    expect(services).toContain('repair');
  });
});
