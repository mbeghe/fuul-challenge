import { IsString, IsNotEmpty, IsIn } from 'class-validator';
import { ProductCode } from '../../constants/product-codes';

export class ScanItemDto {
  @IsString()
  @IsNotEmpty()
  @IsIn(Object.values(ProductCode))
  productCode: string;
}
