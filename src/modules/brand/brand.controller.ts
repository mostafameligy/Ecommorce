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
} from '@nestjs/common';
import { BrandService } from './brand.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto, UpdateBrandParamsDto } from './dto/update-brand.dto';
import { Auth } from 'src/common/decoartor';
import { FileInterceptor } from '@nestjs/platform-express';
import { User } from 'src/common/decoartor/user.decorator';
import type { HUserDcument } from 'src/model';
import type { IBrand, IFile } from 'src/common/interfaces';
import { fileFieldValidation, localMulter } from 'src/common/utils';
import { deleteParams } from './dto/delete.brand';


@Controller('brand')
export class BrandController {
  constructor(private readonly brandService: BrandService  ) {}

  @Auth()
  @Post('createBrand')
  @UseInterceptors(
    FileInterceptor(
      'attachment',
      localMulter({ folder: 'Brand', validation: fileFieldValidation.image }),
    ),
  )
  async create(
    @UploadedFile(
      new ParseFilePipe({
        fileIsRequired: true,
        validators: [
          new MaxFileSizeValidator({
            maxSize: 2 * 1024 * 1024,
          }),
        ],
      }),
    )
    file: IFile,
    @Body() createBrandDto: CreateBrandDto,
    @User() user: HUserDcument,
  ): Promise<IBrand> {
    return await this.brandService.create(createBrandDto, user, file);
  }

  
  @Auth()
  @Patch('updateBrand/:brandId')
  @UseInterceptors(
    FileInterceptor(
      'attachment',
      localMulter({ folder: 'Brand', validation: fileFieldValidation.image }),
    ),
  )
 async   updateBrand(
    @Param() brandParams: UpdateBrandParamsDto,
    @Body() updateBrandDto: UpdateBrandDto,
    @User() user: HUserDcument,
    @UploadedFile(
      new ParseFilePipe({
        fileIsRequired: false,
        validators: [
          new MaxFileSizeValidator({
            maxSize: 2 * 1024 * 1024,
          }),
        ],
      }),
    )
    file?: IFile,
  ) {
    return await this.brandService.update(brandParams, updateBrandDto, user , file);
  }

  @Auth()
  @Get("getAllbrands")
  getAllbrands( @User() user:HUserDcument) {
    return this.brandService.getAllbrands(user);
  }


  @Get('getBrandById/:id')
  findOne(@Param('id') id: string) {
    return this.brandService.getBrandById(id);
  }

  @Auth()
  @Delete('hardDeleteBrand/:id')
  hardDeleteBrand(@Param() params: deleteParams , @User() user:HUserDcument) {
    return this.brandService.hardDeleteBrand(params.id , user);
  }

}
