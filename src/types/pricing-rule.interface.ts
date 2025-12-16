export interface PricingRule {
  productCode: string;
  apply(quantity: number, price: number): number;
}
