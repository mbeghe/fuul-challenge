import { BadRequestException } from '@nestjs/common';

export class InvalidProductException extends BadRequestException {
  constructor(productCode: string) {
    super(`Invalid product code: ${productCode}`);
  }
}
