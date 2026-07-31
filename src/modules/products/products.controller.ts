import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  UploadedFiles,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto, UpdateProductParamsDto } from './dto/update-product.dto';
import { Auth } from 'src/common/decoartor';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { fileFieldValidation, localMulter } from 'src/common/utils';
import { User } from 'src/common/decoartor/user.decorator';
import type { HUserDcument } from 'src/model';
import { IFile } from 'src/common/interfaces';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Auth()
  @UseInterceptors(
    FilesInterceptor(
      'images',
      10,
      localMulter({
        folder: 'Products',
        validation: fileFieldValidation.image,
      }),
    ),
  )
  @Post('createProduct')
  create(
    @Body() createProductDto: CreateProductDto,
    @User() user: HUserDcument,
    @UploadedFiles(
      new ParseFilePipe({
        fileIsRequired: true,
        validators: [
          new MaxFileSizeValidator({
            maxSize: 2 * 1024 * 1024,
          }),
        ],
      }),
    )
    files: IFile[],
  ) {
    return this.productsService.create(createProductDto, user, files);
  }



  @Auth()
  @UseInterceptors(
    FilesInterceptor(
      'images',
      10,
      localMulter({
        folder: 'Products',
        validation: fileFieldValidation.image,
      }),
    ),
  )
  @Patch('updateProduct/:productId')
  update(
    @Param() params: UpdateProductParamsDto,
    @Body() updateProductDto: UpdateProductDto,
    @User() user: HUserDcument,
    @UploadedFiles(
      new ParseFilePipe({
        fileIsRequired: true,
        validators: [
          new MaxFileSizeValidator({
            maxSize: 2 * 1024 * 1024,
          }),
        ],
      }),
    )
    files?: IFile[],
  ) {
    return this.productsService.update(params, updateProductDto , user ,  files);
  }


  @Auth()
  @Get("getAllProducts")
  getAllProducts(@User() user:HUserDcument) {
    return this.productsService.getAllProducts(user);
  }

  @Auth()
  @Get('findOneById/:id')
  findOneById(@Param('id') id: string , @User() user:HUserDcument) {
    return this.productsService.findOneById(id , user);
  }

  @Auth()
  @Delete('HardDeleteProduct/:id')
  HardDeleteProduct(@Param('id') id: string , @User() user:HUserDcument) {
    return this.productsService.HardDeleteProduct(id , user);
  }
}
