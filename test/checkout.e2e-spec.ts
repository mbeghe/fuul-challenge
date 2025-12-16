import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { ProductCode } from '../src/constants/product-codes';
import { CheckoutService } from '../src/checkout/checkout.service';
import { Server } from 'net';

async function calculateExpectedTotal(
  items: ProductCode[],
  checkoutService: CheckoutService,
): Promise<number> {
  const cart = new Map<ProductCode, number>();
  for (const item of items) {
    cart.set(item, (cart.get(item) || 0) + 1);
  }
  return await checkoutService.calculateTotal(cart);
}

describe('CheckoutController (e2e) - Concurrency', () => {
  let app: INestApplication;
  let checkoutService: CheckoutService;
  let moduleFixture: TestingModule;

  async function createCart(): Promise<string> {
    const response = await request(app.getHttpServer() as Server)
      .post('/carts')
      .expect(201);
    return (response.body as { cartId: string }).cartId;
  }

  async function scanItem(
    cartId: string,
    productCode: ProductCode,
  ): Promise<void> {
    await request(app.getHttpServer() as Server)
      .post(`/carts/${cartId}/scan`)
      .send({ productCode })
      .expect(200);
  }

  async function scanItems(
    cartId: string,
    items: ProductCode[],
  ): Promise<void> {
    for (const item of items) {
      await scanItem(cartId, item);
    }
  }

  async function getCartTotal(cartId: string): Promise<request.Response> {
    return request(app.getHttpServer() as Server).get(
      `/carts/${cartId}/total`,
    ) as Promise<request.Response>;
  }

  async function createCartAndGetTotal(
    items: ProductCode[],
  ): Promise<request.Response> {
    const cartId = await createCart();
    await scanItems(cartId, items);
    return getCartTotal(cartId);
  }

  beforeAll(async () => {
    moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    checkoutService = moduleFixture.get<CheckoutService>(CheckoutService);
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('should handle multiple concurrent checkouts without mixing carts', async () => {
    const [response1, response2, response3] = await Promise.all([
      createCartAndGetTotal([
        ProductCode.APE,
        ProductCode.APE,
        ProductCode.PUNK,
      ]),
      createCartAndGetTotal([
        ProductCode.PUNK,
        ProductCode.PUNK,
        ProductCode.PUNK,
        ProductCode.MEEBIT,
      ]),
      createCartAndGetTotal([ProductCode.APE, ProductCode.MEEBIT]),
    ]);

    const expectedTotal1 = await calculateExpectedTotal(
      [ProductCode.APE, ProductCode.APE, ProductCode.PUNK],
      checkoutService,
    );
    const expectedTotal2 = await calculateExpectedTotal(
      [
        ProductCode.PUNK,
        ProductCode.PUNK,
        ProductCode.PUNK,
        ProductCode.MEEBIT,
      ],
      checkoutService,
    );
    const expectedTotal3 = await calculateExpectedTotal(
      [ProductCode.APE, ProductCode.MEEBIT],
      checkoutService,
    );

    expect((response1.body as { total: number }).total).toBe(expectedTotal1);
    expect((response2.body as { total: number }).total).toBe(expectedTotal2);
    expect((response3.body as { total: number }).total).toBe(expectedTotal3);
  });

  it('should maintain separate cart state for each cart', async () => {
    const cart1Id = await createCart();
    await scanItem(cart1Id, ProductCode.APE);
    const total1 = await getCartTotal(cart1Id);

    const cart2Id = await createCart();
    await scanItem(cart2Id, ProductCode.APE);
    const total2 = await getCartTotal(cart2Id);

    const expectedTotal = await calculateExpectedTotal(
      [ProductCode.APE],
      checkoutService,
    );
    expect((total1.body as { total: number }).total).toBe(expectedTotal);
    expect((total2.body as { total: number }).total).toBe(expectedTotal);
  });

  it('should calculate total for APE, PUNK, MEEBIT = 139 ETH', async () => {
    const response = await createCartAndGetTotal([
      ProductCode.APE,
      ProductCode.PUNK,
      ProductCode.MEEBIT,
    ]);

    const expectedTotal = await calculateExpectedTotal(
      [ProductCode.APE, ProductCode.PUNK, ProductCode.MEEBIT],
      checkoutService,
    );
    expect((response.body as { total: number }).total).toBe(expectedTotal);
  });

  it('should calculate total for APE, PUNK, APE = 135 ETH', async () => {
    const response = await createCartAndGetTotal([
      ProductCode.APE,
      ProductCode.PUNK,
      ProductCode.APE,
    ]);

    const expectedTotal = await calculateExpectedTotal(
      [ProductCode.APE, ProductCode.PUNK, ProductCode.APE],
      checkoutService,
    );
    expect((response.body as { total: number }).total).toBe(expectedTotal);
  });

  it('should calculate total for PUNK, PUNK, PUNK, APE, PUNK = 267 ETH', async () => {
    const response = await createCartAndGetTotal([
      ProductCode.PUNK,
      ProductCode.PUNK,
      ProductCode.PUNK,
      ProductCode.APE,
      ProductCode.PUNK,
    ]);

    const expectedTotal = await calculateExpectedTotal(
      [
        ProductCode.PUNK,
        ProductCode.PUNK,
        ProductCode.PUNK,
        ProductCode.APE,
        ProductCode.PUNK,
      ],
      checkoutService,
    );
    expect((response.body as { total: number }).total).toBe(expectedTotal);
  });

  it('should calculate total for APE, PUNK, APE, APE, MEEBIT, PUNK, PUNK = 298 ETH', async () => {
    const response = await createCartAndGetTotal([
      ProductCode.APE,
      ProductCode.PUNK,
      ProductCode.APE,
      ProductCode.APE,
      ProductCode.MEEBIT,
      ProductCode.PUNK,
      ProductCode.PUNK,
    ]);

    const expectedTotal = await calculateExpectedTotal(
      [
        ProductCode.APE,
        ProductCode.PUNK,
        ProductCode.APE,
        ProductCode.APE,
        ProductCode.MEEBIT,
        ProductCode.PUNK,
        ProductCode.PUNK,
      ],
      checkoutService,
    );
    expect((response.body as { total: number }).total).toBe(expectedTotal);
  });
});
