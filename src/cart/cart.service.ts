import { Injectable } from '@nestjs/common/decorators/core';
import { ProductCode } from '../constants/product-codes';
import { randomUUID } from 'crypto';
import { CartNotFoundException } from '../common/exceptions/cart-not-found.exception';

@Injectable()
export class CartService {
  private carts: Map<string, Map<ProductCode, number>> = new Map();

  createCart(): string {
    const cartId = randomUUID();
    this.carts.set(cartId, new Map<ProductCode, number>());
    return cartId;
  }

  getCart(cartId: string): Map<ProductCode, number> {
    const cart = this.carts.get(cartId);
    if (!cart) {
      throw new CartNotFoundException(cartId);
    }
    return cart;
  }

  addItem(cartId: string, productCode: ProductCode): void {
    const cart = this.getCart(cartId);
    const currentQuantity = cart.get(productCode) || 0;
    cart.set(productCode, currentQuantity + 1);
  }

  deleteCart(cartId: string): void {
    this.carts.delete(cartId);
  }
}
