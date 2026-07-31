import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Patch,
  Req,
  SetMetadata,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { UserService } from './user.service';
import type { Request } from 'express';
import { Auth } from 'src/common/decoartor';
import { TokenTypeEnums } from 'src/common/enum';
import { User } from 'src/common/decoartor/user.decorator';
import type { HUserDcument } from 'src/model';
import type { IUser } from 'src/common/interfaces';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { fileFieldValidation, localMulter } from 'src/common/utils';
import type { IFile } from 'src/common/interfaces';

@Controller('user')
export class UserController {
  constructor(private userService: UserService) {}

  @Auth(TokenTypeEnums.Access)
  @Get()
  Profile(@Req() req: Request, @User() user: HUserDcument): IUser {
    return req.user;
  }

  @UseInterceptors(
    FileInterceptor('attachment', localMulter({folder:"user" , validation:fileFieldValidation.image})),
  )
  @Auth(TokenTypeEnums.Access)
  @Patch('profileImage')
  ProfileImage(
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
    file: IFile,
  ) {
    return file;
  }


    @UseInterceptors(
    FilesInterceptor ('attachment', 3, localMulter({folder:"user" , validation:fileFieldValidation.image})),
  )
  @Auth(TokenTypeEnums.Access)
  @Patch('ProfileCoverImage')
  ProfileCoverImage(
    @UploadedFiles(
      new ParseFilePipe({
        fileIsRequired: false,
        validators: [
          new MaxFileSizeValidator({
            maxSize: 2 * 1024 * 1024,
          }),
        ],
      }),
    )
    files: Array<IFile>,
  ) {
    return files;
  }

  @Auth()
  @Get("getuserById/:id")
 async GetUserById(
    @Param("id") id:string 
  ){
    return await this.userService.getUserById(id);
  }

  @Auth()
  @Delete("deleteUser")
 async DeleteUserHard(
    @User() user: HUserDcument,
  ){
    return await this.userService.hardDeleteUser(user);
  }

    @Auth()
  @Delete("SoftdeleteUser")
 async DeleteUserSoft(
    @User() user: HUserDcument,
  ){
    return await this.userService.softDeleteUser(user);
  }


}
