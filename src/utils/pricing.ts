export interface ServicePricing {
  name: string;
  basePrice: number;
}

export function calculateTotal(services: ServicePricing[], taxRate: number): number {
  const subtotal = services.reduce((sum, s) => sum + s.basePrice, 0);
  const total = subtotal * (1 + taxRate);
  return Math.round(total * 100) / 100;
}
