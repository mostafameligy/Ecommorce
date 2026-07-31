import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import { BrandDbModel, CategoryDbModel } from 'src/model';
import { BrandRepository, CategoryRepository } from 'src/common/repositery';

@Module({
  imports:[CategoryDbModel ,BrandDbModel ],
  controllers: [CategoryController],
  providers: [CategoryService , CategoryRepository , BrandRepository],
})
export class CategoryModule {}
