import { ProductCode } from '../constants/product-codes';
import { PricingService } from './pricing.service';
import { PRICING_RULES } from '../constants/pricing-rules';
import { PricingRule } from '../types/pricing-rule.interface';
import { ProductPrices } from '../constants/product-prices';

describe('PricingService', () => {
  it('should be defined', () => {
    const service = new PricingService();
    expect(service).toBeDefined();
  });

  describe('calculatePrice', () => {
    it('should apply 2-for-1 discount for APE when quantity >= 2', () => {
      const service = new PricingService(PRICING_RULES);
      const discount = service.calculatePrice(
        ProductCode.APE,
        2,
        ProductPrices[ProductCode.APE],
      );
      expect(discount).toBe(-75);
    });

    it('should apply 2-for-1 discount for 3 APE items', () => {
      const service = new PricingService(PRICING_RULES);
      const discount = service.calculatePrice(
        ProductCode.APE,
        3,
        ProductPrices[ProductCode.APE],
      );
      expect(discount).toBe(-75);
    });

    it('should apply bulk discount for PUNK when quantity >= 3', () => {
      const service = new PricingService(PRICING_RULES);
      const discount = service.calculatePrice(
        ProductCode.PUNK,
        3,
        ProductPrices[ProductCode.PUNK],
      );
      expect(discount).toBe(-36);
    });

    it('should apply bulk discount for 4 PUNK items', () => {
      const service = new PricingService(PRICING_RULES);
      const discount = service.calculatePrice(
        ProductCode.PUNK,
        4,
        ProductPrices[ProductCode.PUNK],
      );
      expect(discount).toBe(-48);
    });

    it('should not apply discount when quantity is below minimum', () => {
      const service = new PricingService(PRICING_RULES);
      const apeDiscount = service.calculatePrice(
        ProductCode.APE,
        1,
        ProductPrices[ProductCode.APE],
      );
      const punkDiscount = service.calculatePrice(
        ProductCode.PUNK,
        2,
        ProductPrices[ProductCode.PUNK],
      );
      expect(apeDiscount).toBe(0);
      expect(punkDiscount).toBe(0);
    });

    it('should not apply discount for MEEBIT', () => {
      const service = new PricingService(PRICING_RULES);
      const discount = service.calculatePrice(
        ProductCode.MEEBIT,
        10,
        ProductPrices[ProductCode.MEEBIT],
      );
      expect(discount).toBe(0);
    });
  });

  describe('addRule', () => {
    it('should allow adding new discount rules dynamically', () => {
      const service = new PricingService();
      const newRule: PricingRule = {
        productCode: ProductCode.MEEBIT,
        apply: (quantity: number, price: number): number => {
          if (quantity < 5) return 0;
          return -(quantity * price * 0.1);
        },
      };

      service.addRule(newRule);

      const discount = service.calculatePrice(
        ProductCode.MEEBIT,
        5,
        ProductPrices[ProductCode.MEEBIT],
      );
      expect(discount).toBe(-2);
    });

    it('should apply multiple rules for the same product', () => {
      const service = new PricingService();
      const rule1: PricingRule = {
        productCode: ProductCode.MEEBIT,
        apply: (quantity: number, price: number): number => {
          if (quantity < 3) return 0;
          return -(quantity * price * 0.1);
        },
      };

      const rule2: PricingRule = {
        productCode: ProductCode.MEEBIT,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        apply: (quantity: number, _price: number): number => {
          if (quantity < 5) return 0;
          return -5;
        },
      };

      service.addRule(rule1);
      service.addRule(rule2);

      const discount = service.calculatePrice(
        ProductCode.MEEBIT,
        5,
        ProductPrices[ProductCode.MEEBIT],
      );
      expect(discount).toBe(-7);
    });
  });

  describe('custom rules', () => {
    it('should use custom rules when provided', () => {
      const customRules = {
        TEST_RULE: {
          productCode: ProductCode.APE,
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          apply: (quantity: number, _price: number): number => {
            if (quantity < 5) return 0;
            return -10;
          },
        },
      };

      const service = new PricingService(customRules);
      const discount = service.calculatePrice(
        ProductCode.APE,
        5,
        ProductPrices[ProductCode.APE],
      );
      expect(discount).toBe(-10);
    });
  });
});
