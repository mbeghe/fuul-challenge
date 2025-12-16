import { Test, TestingModule } from '@nestjs/testing';
import { ProductService } from './product.service';
import { ProductCode } from '../constants/product-codes';
import { ProductPrices } from '../constants/product-prices';

describe('ProductService', () => {
  let service: ProductService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProductService],
    }).compile();

    service = module.get<ProductService>(ProductService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getPrice', () => {
    it('should return correct price for APE', async () => {
      const price = await service.getPrice(ProductCode.APE);
      expect(price).toBe(ProductPrices[ProductCode.APE]);
    });

    it('should return correct price for PUNK', async () => {
      const price = await service.getPrice(ProductCode.PUNK);
      expect(price).toBe(ProductPrices[ProductCode.PUNK]);
    });

    it('should return correct price for MEEBIT', async () => {
      const price = await service.getPrice(ProductCode.MEEBIT);
      expect(price).toBe(ProductPrices[ProductCode.MEEBIT]);
    });
  });

  describe('isValidProduct', () => {
    it('should return true for valid product codes', () => {
      expect(service.isValidProduct(ProductCode.APE)).toBe(true);
      expect(service.isValidProduct(ProductCode.PUNK)).toBe(true);
      expect(service.isValidProduct(ProductCode.MEEBIT)).toBe(true);
    });

    it('should return false for invalid product codes', () => {
      expect(service.isValidProduct('INVALID')).toBe(false);
      expect(service.isValidProduct('')).toBe(false);
    });
  });
});
