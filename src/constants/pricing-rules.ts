import { PricingRule } from '../types/pricing-rule.interface';
import { ProductCode } from './product-codes';

export const PRICING_RULES: Record<string, PricingRule> = {
  APE_TWO_FOR_ONE: {
    productCode: ProductCode.APE,
    apply: (quantity: number, price: number): number => {
      if (quantity < 2) return 0;
      const freeItems = Math.floor(quantity / 2);
      return -(freeItems * price);
    },
  },
  PUNK_BULK: {
    productCode: ProductCode.PUNK,
    apply: (quantity: number, price: number): number => {
      if (quantity < 3) return 0;
      const discountPerUnit = price * 0.2;
      return -(quantity * discountPerUnit);
    },
  },
} as const;
