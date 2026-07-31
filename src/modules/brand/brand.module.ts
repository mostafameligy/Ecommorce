import { Module } from '@nestjs/common';
import { BrandService } from './brand.service';
import { BrandController } from './brand.controller';
import { BrandDbModel } from 'src/model';
import { BrandRepository } from 'src/common/repositery';

@Module({
  imports:[BrandDbModel],
  controllers: [BrandController],
  providers: [BrandService , BrandRepository],
})
export class BrandModule {}
