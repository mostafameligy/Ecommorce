import { Transform } from 'class-transformer';
import {
    IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Types } from 'mongoose';
import { IProducts } from 'src/common/interfaces';

export class CreateProductDto implements Partial<IProducts> {
  @MaxLength(50)
  @MinLength(2)
  @IsString()
  @IsNotEmpty()
  name!: string;

  @MaxLength(5000)
  @MinLength(2)
  @IsString()
  @IsNotEmpty()
  discription!: string;

  @Transform(({ value }) => {
    Number(value);
  })
  @IsPositive()
  @Min(0)
  stock!: number;

  @Transform(({ value }) => {
    Number(value);
  })
  @IsPositive()
  @Min(0)
  originalPrice!: number;

  @Transform(({ value }) => {
    Number(value);
  })
  @IsPositive()
  @Min(0)
  salePrice!: number;

  @Transform(({ value }) => {
    Number(value);
  })
  @IsPositive()
  @Min(0)
  @Max(100)
  @IsOptional()
  discountPercent?: number;
  
  @IsMongoId()
  brandId!: Types.ObjectId;

  @IsMongoId()
  categoryId! : Types.ObjectId;

}
