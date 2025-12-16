import { Injectable, Optional } from '@nestjs/common/decorators/core';
import { ProductCode } from '../constants/product-codes';
import { PRICING_RULES } from '../constants/pricing-rules';
import { PricingRule } from '../types/pricing-rule.interface';

@Injectable()
export class PricingService {
  private readonly rules: Map<string, PricingRule[]> = new Map();

  constructor(@Optional() customRules?: Record<string, PricingRule>) {
    if (customRules) {
      Object.values(customRules).forEach((rule) => {
        this.addRule(rule);
      });
    } else {
      this.initializeDefaultRules();
    }
  }

  private initializeDefaultRules(): void {
    Object.values(PRICING_RULES).forEach((rule) => {
      this.addRule(rule);
    });
  }

  calculatePrice(
    productCode: ProductCode,
    quantity: number,
    price: number,
  ): number {
    const rules = this.rules.get(productCode) || [];
    let totalDiscount = 0;

    for (const rule of rules) {
      totalDiscount += rule.apply(quantity, price);
    }

    return totalDiscount;
  }

  addRule(rule: PricingRule): void {
    if (!this.rules.has(rule.productCode)) {
      this.rules.set(rule.productCode, []);
    }
    this.rules.get(rule.productCode)!.push(rule);
  }
}
