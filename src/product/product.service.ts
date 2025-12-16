import { Injectable } from '@nestjs/common/decorators/core';
import { ProductCode } from '../constants/product-codes';
import { ProductPrices } from '../constants/product-prices';

@Injectable()
export class ProductService {
  async getPrice(productCode: ProductCode): Promise<number> {
    return Promise.resolve(ProductPrices[productCode]);
  }

  isValidProduct(code: string): boolean {
    return Object.values(ProductCode).includes(code as ProductCode);
  }
}
