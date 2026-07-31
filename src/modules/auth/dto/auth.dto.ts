import { Transform } from "class-transformer"
import { IsBoolean, IsEmail, IsEnum, IsNotEmpty, IsNumber, IsString, IsStrongPassword, Matches, Max, MaxLength, Min, MinLength, registerDecorator, Validate, ValidateIf, ValidationArguments, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from "class-validator"
import { isMatch } from "src/common/decoartor"
import { IUser } from "src/common/interfaces"
import { verifySchame } from "../auth.validation";

import {z} from "zod"





export class SignupDto implements IUser{

    @IsString()
    @MinLength(2)
    @MaxLength(20)
    userName!:string;
    
    @IsEmail()
    email!:string

    
    @IsStrongPassword({minLength:5 , minLowercase:1 , minNumbers:3 ,minUppercase:1 , minSymbols:1})
    @IsString()
    password!:string

    @ValidateIf((data:SignupDto)=>{
        return Boolean(data.password);
    })
    @isMatch(["password"])
    confirmPassword!:string
    

}


export class VerifyDto{
    @IsEmail()
    email!:string  

    @IsString()
    @MinLength(4)
    @MaxLength(20)
    dto!:string;

}

export class resendEmailDto {
    @IsEmail()
    email!:string    
}
export class LoginDto extends resendEmailDto {



    @IsStrongPassword({minLength:5 , minLowercase:1 , minNumbers:3 ,minUppercase:1 , minSymbols:1})
    @IsString()
    password!:string

}


export class RestoreAccountDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  otp!: string;
}




export class ChangePasswordODto {


    @IsNotEmpty()
    @IsString()
    otp!: string;

    @IsString()
    @MinLength(8)
    @IsStrongPassword({minLength:5 , minLowercase:1 , minNumbers:3 ,minUppercase:1 , minSymbols:1})
    @IsString()
    newPassword!: string;
}

export class SendOtpChangePasswordDto {

  @IsEmail()
  @IsNotEmpty()
  email!: string;
}



export class ForgetPasswordDto {
  @IsEmail()
  email!: string;

  @IsNotEmpty()
  @IsString()
  otp!: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  newPassword!: string;
}