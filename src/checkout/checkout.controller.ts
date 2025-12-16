import { HttpStatus } from '@nestjs/common';
import { Controller } from '@nestjs/common/decorators/core';
import {
  Post,
  HttpCode,
  Param,
  Body,
  Get,
} from '@nestjs/common/decorators/http';
import { CartService } from '../cart/cart.service';
import { ProductCode } from '../constants/product-codes';
import { CURRENCY } from '../constants/currency';
import { CheckoutService } from './checkout.service';
import { ScanItemDto } from './dto/scan-item.dto';
import { CartResponseDto } from './dto/cart-response.dto';
import { TotalResponseDto } from './dto/total-response.dto';
import { ScanResponseDto } from './dto/scan-response.dto';

@Controller('carts')
export class CheckoutController {
  constructor(
    private readonly cartService: CartService,
    private readonly checkoutService: CheckoutService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  createCart(): CartResponseDto {
    const cartId = this.cartService.createCart();
    return { cartId };
  }

  @Post(':cartId/scan')
  @HttpCode(HttpStatus.OK)
  scan(
    @Param('cartId') cartId: string,
    @Body() scanItemDto: ScanItemDto,
  ): ScanResponseDto {
    const productCode = scanItemDto.productCode as ProductCode;
    this.cartService.addItem(cartId, productCode);
    return { message: 'Item scanned successfully' };
  }

  @Get(':cartId/total')
  async getTotal(@Param('cartId') cartId: string): Promise<TotalResponseDto> {
    const cart = this.cartService.getCart(cartId);
    const total = await this.checkoutService.calculateTotal(cart);
    return {
      total,
      currency: CURRENCY,
    };
  }
}
