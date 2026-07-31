import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { BrandDbModel, CategoryDbModel, ProductsDbModel } from 'src/model';
import { BrandRepository, CategoryRepository, ProductsRepository } from 'src/common/repositery';

@Module({
  imports:[ProductsDbModel , CategoryDbModel , BrandDbModel],
  controllers: [ProductsController],
  providers: [ProductsService , CategoryRepository, BrandRepository , ProductsRepository],
})
export class ProductsModule {}
