import { CartService } from './cart.service';
import { ProductCode } from '../constants/product-codes';

describe('CartService', () => {
  let service: CartService;

  beforeEach(() => {
    service = new CartService();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createCart', () => {
    it('should create a new cart and return a cartId', () => {
      const cartId = service.createCart();
      expect(cartId).toBeDefined();
      expect(typeof cartId).toBe('string');
    });

    it('should create unique cart IDs', () => {
      const cartId1 = service.createCart();
      const cartId2 = service.createCart();
      expect(cartId1).not.toBe(cartId2);
    });
  });

  describe('getCart', () => {
    it('should return an empty cart for a newly created cart', () => {
      const cartId = service.createCart();
      const cart = service.getCart(cartId);
      expect(cart).toBeDefined();
      expect(cart.size).toBe(0);
    });

    it('should throw CartNotFoundException for non-existent cart', () => {
      expect(() => service.getCart('non-existent-id')).toThrow();
    });
  });

  describe('addItem', () => {
    it('should add an item to the cart', () => {
      const cartId = service.createCart();
      service.addItem(cartId, ProductCode.APE);
      const cart = service.getCart(cartId);
      expect(cart.get(ProductCode.APE)).toBe(1);
    });

    it('should increment quantity when adding the same item multiple times', () => {
      const cartId = service.createCart();
      service.addItem(cartId, ProductCode.APE);
      service.addItem(cartId, ProductCode.APE);
      service.addItem(cartId, ProductCode.APE);
      const cart = service.getCart(cartId);
      expect(cart.get(ProductCode.APE)).toBe(3);
    });

    it('should handle multiple different items', () => {
      const cartId = service.createCart();
      service.addItem(cartId, ProductCode.APE);
      service.addItem(cartId, ProductCode.PUNK);
      service.addItem(cartId, ProductCode.MEEBIT);
      const cart = service.getCart(cartId);
      expect(cart.get(ProductCode.APE)).toBe(1);
      expect(cart.get(ProductCode.PUNK)).toBe(1);
      expect(cart.get(ProductCode.MEEBIT)).toBe(1);
    });

    it('should throw error when adding item to non-existent cart', () => {
      expect(() => service.addItem('non-existent-id', ProductCode.APE)).toThrow(
        'Cart with id non-existent-id not found',
      );
    });
  });

  describe('deleteCart', () => {
    it('should delete a cart', () => {
      const cartId = service.createCart();
      service.deleteCart(cartId);
      expect(() => service.getCart(cartId)).toThrow();
    });

    it('should not throw error when deleting non-existent cart', () => {
      expect(() => service.deleteCart('non-existent-id')).not.toThrow();
    });
  });

  describe('isolation', () => {
    it('should maintain separate carts for different cartIds', () => {
      const cartId1 = service.createCart();
      const cartId2 = service.createCart();

      service.addItem(cartId1, ProductCode.APE);
      service.addItem(cartId1, ProductCode.PUNK);

      service.addItem(cartId2, ProductCode.MEEBIT);
      service.addItem(cartId2, ProductCode.MEEBIT);

      const cart1 = service.getCart(cartId1);
      const cart2 = service.getCart(cartId2);

      expect(cart1.get(ProductCode.APE)).toBe(1);
      expect(cart1.get(ProductCode.PUNK)).toBe(1);
      expect(cart1.get(ProductCode.MEEBIT)).toBeUndefined();

      expect(cart2.get(ProductCode.APE)).toBeUndefined();
      expect(cart2.get(ProductCode.PUNK)).toBeUndefined();
      expect(cart2.get(ProductCode.MEEBIT)).toBe(2);
    });
  });
});
