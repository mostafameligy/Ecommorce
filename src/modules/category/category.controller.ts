import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile, ParseFilePipe, MaxFileSizeValidator } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto, UpdateCategoryParamsDto } from './dto/update-category.dto';
import { Auth } from 'src/common/decoartor';
import { FileInterceptor } from '@nestjs/platform-express';
import { fileFieldValidation, localMulter } from 'src/common/utils';
import type { HUserDcument } from 'src/model';
import type {  IFile } from 'src/common/interfaces';
import { User } from 'src/common/decoartor/user.decorator';

@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

    @Auth()
    @Post('createCategory')
    @UseInterceptors(
      FileInterceptor(
        'attachment',
        localMulter({ folder: 'Category', validation: fileFieldValidation.image }),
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
      @Body() createCategoryDto: CreateCategoryDto,
      @User() user: HUserDcument,
    ) {
      return await this.categoryService.create(createCategoryDto, user, file);
    }
  
    @Auth()
    @Patch('updateCategory/:categoryId')
    @UseInterceptors(
      FileInterceptor(
        'attachment',
        localMulter({ folder: 'Category', validation: fileFieldValidation.image }),
      ),
    )
   async   updateCategory(
      @Param() CategoryParams: UpdateCategoryParamsDto,
      @Body() updateCategoryDto: UpdateCategoryDto,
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
      console.log(CategoryParams , "from controller");
      
      return await this.categoryService.update(CategoryParams, updateCategoryDto, user , file);
    }

  @Auth()
  @Get("getAllCategorys")
  getAllCategorys(@User() user:HUserDcument) {
    return this.categoryService.getAllCategorys(user);
  }

  @Auth()
  @Get('getCategoryById/:id')
  findOne(@Param('id') id: string) {
    return this.categoryService.getCategoryById(id);
  }


  @Auth()
  @Delete('hardDeleteCategory/:id')
  hardDeleteCategory(@Param('id') id: string , @User() user:HUserDcument) {
    return this.categoryService.hardDeleteCategory(id , user);
  }
}
