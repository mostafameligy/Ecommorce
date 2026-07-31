import { BadRequestException, Body, Controller, DefaultValuePipe, Get, HttpCode, Param, ParseEnumPipe, ParseFloatPipe, ParseIntPipe, Patch, Post, Req, Res, UseInterceptors, ValidationPipe } from "@nestjs/common";
import { AuthService } from "./auth.service";
import {   ChangePasswordODto, ForgetPasswordDto, LoginDto, resendEmailDto, RestoreAccountDto, SendOtpChangePasswordDto, SignupDto, VerifyDto } from "./dto";
import { CustomValidationPipe } from "src/common/pipe";
import { authValidationSchame } from "./auth.validation";
import { IUser } from "src/common/interfaces";
import { $ZodCheckIncludesInternals } from "zod/v4/core";
import { WatchInterSeptor } from "src/common/interseptor";
import { Auth } from "src/common/decoartor";
import type{ HUserDcument } from "src/model";
import { User } from "src/common/decoartor/user.decorator";


@Controller("auth")
export class AuthControlle { 
    constructor(private authService:AuthService){}
    @Get()
    test():any{
        return {
            message:"auth sucessfully"
        }
    }
    @HttpCode(202)
    @Post("signUp")
  async  signUp(
        @Body() body:SignupDto
    ):Promise<IUser>{  
        return await this.authService.signUp(body)
        
    }

    @Patch("verifyEmail")
   async  verifyEmail(@Body() body:VerifyDto){
         await this.authService.verifyEmail(body);
        return {
        message:"email is verified"
      };
    }

    @Patch("resendOtp")
   async  resendOtp(@Body() body:resendEmailDto){
        
       await this.authService.resendOtp({email: body.email}); ;
        return 
    }

    @UseInterceptors(WatchInterSeptor)
    @Get("login")
    async  login(@Body() body:LoginDto){
        return await this.authService.login(body);
    }

    @Patch("restorAccount")
    async  restoreAccount(@Body() body:RestoreAccountDto){
        return await this.authService.restorAccount(body.email , body.otp);
    }

    @Auth()
    @Get("sendOtpChangePassword")
    async sendOtpChangePassword(  @User() user: HUserDcument){
        return await this.authService.sendOtpChangePassword( user.email );
    }

    @Auth()
    @Patch("cahngePassword")
    async changePassword(  @User() user: HUserDcument  , @Body() { newPassword , otp}:ChangePasswordODto){
        return await this.authService.changePassowrd({ newPassword , otp} , user);
    }

    
    @Get("sendOtpForgetPassword")
    async sendOtpForgetPassword(  @Body() {email}:SendOtpChangePasswordDto){
        return await this.authService.sendOtpForgetPassword( email );
    }

    @Patch("forgetPassword")
    async forgetPassword(   @Body() { newPassword , otp , email}:ForgetPasswordDto){
        return await this.authService.forgetPassword({ newPassword , otp ,email} );
    }


}