import { ProductCode } from '../constants/product-codes';
import { ProductService } from '../product/product.service';
import { PricingService } from '../pricing/pricing.service';
import { Injectable } from '@nestjs/common/decorators/core';

@Injectable()
export class CheckoutService {
  constructor(
    private readonly productService: ProductService,
    private readonly pricingService: PricingService,
  ) {}

  async calculateTotal(cart: Map<ProductCode, number>): Promise<number> {
    const codes = Array.from(cart.keys());
    const pricePromises = codes.map((code) =>
      this.productService.getPrice(code),
    );
    const pricesArray = await Promise.all(pricePromises);

    const prices = new Map<ProductCode, number>();
    codes.forEach((code, index) => {
      prices.set(code, pricesArray[index]);
    });

    let total = 0;
    for (const [code, quantity] of cart.entries()) {
      const price = prices.get(code)!;
      const basePrice = price * quantity;
      const discount = this.pricingService.calculatePrice(
        code,
        quantity,
        price,
      );
      total += basePrice + discount;
    }

    return total;
  }
}
