import { CheckoutService } from './checkout.service';
import { ProductService } from '../product/product.service';
import { PricingService } from '../pricing/pricing.service';
import { PRICING_RULES } from '../constants/pricing-rules';
import { ProductCode } from '../constants/product-codes';

describe('CheckoutService', () => {
  let productService: ProductService;
  let pricingService: PricingService;
  let service: CheckoutService;

  beforeEach(() => {
    productService = new ProductService();
    pricingService = new PricingService(PRICING_RULES);
    service = new CheckoutService(productService, pricingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('calculateTotal', () => {
    it('should calculate total for APE, PUNK, MEEBIT = 139 ETH', async () => {
      const cart = new Map<ProductCode, number>();
      cart.set(ProductCode.APE, 1);
      cart.set(ProductCode.PUNK, 1);
      cart.set(ProductCode.MEEBIT, 1);
      const total = await service.calculateTotal(cart);
      expect(total).toBe(139);
    });

    it('should calculate total for APE, PUNK, APE = 135 ETH', async () => {
      const cart = new Map<ProductCode, number>();
      cart.set(ProductCode.APE, 2);
      cart.set(ProductCode.PUNK, 1);
      const total = await service.calculateTotal(cart);
      expect(total).toBe(135);
    });

    it('should calculate total for PUNK, PUNK, PUNK, APE, PUNK = 267 ETH', async () => {
      const cart = new Map<ProductCode, number>();
      cart.set(ProductCode.PUNK, 4);
      cart.set(ProductCode.APE, 1);
      const total = await service.calculateTotal(cart);
      expect(total).toBe(267);
    });

    it('should calculate total for APE, PUNK, APE, APE, MEEBIT, PUNK, PUNK = 298 ETH', async () => {
      const cart = new Map<ProductCode, number>();
      cart.set(ProductCode.APE, 3);
      cart.set(ProductCode.PUNK, 3);
      cart.set(ProductCode.MEEBIT, 1);
      const total = await service.calculateTotal(cart);
      expect(total).toBe(298);
    });
  });

  describe('discounts', () => {
    it('should apply 2-for-1 discount for 3 APE items', async () => {
      const cart = new Map<ProductCode, number>();
      cart.set(ProductCode.APE, 3);
      const total = await service.calculateTotal(cart);
      expect(total).toBe(150);
    });

    it('should apply bulk discount for 3+ PUNK items', async () => {
      const cart = new Map<ProductCode, number>();
      cart.set(ProductCode.PUNK, 3);
      const total = await service.calculateTotal(cart);
      expect(total).toBe(144);
    });

    it('should not apply discount for less than minimum quantity', async () => {
      const cart = new Map<ProductCode, number>();
      cart.set(ProductCode.APE, 1);
      const total = await service.calculateTotal(cart);
      expect(total).toBe(75);
    });
  });
});
