import { Module } from '@nestjs/common/decorators/modules';
import { ProductService } from './product/product.service';
import { CheckoutService } from './checkout/checkout.service';
import { CheckoutController } from './checkout/checkout.controller';
import { CartService } from './cart/cart.service';
import { PricingService } from './pricing/pricing.service';

@Module({
  imports: [],
  controllers: [CheckoutController],
  providers: [ProductService, CheckoutService, CartService, PricingService],
})
export class AppModule {}
