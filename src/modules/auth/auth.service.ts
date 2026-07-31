import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { HydratedDocument, Model } from "mongoose";
import { IUser } from "src/common/interfaces";
import type{ HUserDcument } from "src/model";
import { ChangePasswordODto, ForgetPasswordDto, LoginDto, resendEmailDto, SendOtpChangePasswordDto, SignupDto, VerifyDto } from "./dto";
import { UserRepository } from "src/common/repositery/user.repositery";
import { CacheService } from "src/common/service/cache.service";
import { createOtp, createOtpandKey, createOtpKey, EmailService, TokenService } from "src/common/service";
import { Hash } from "src/common/security";
import { ProviderEnums } from "src/common/enum";



@Injectable()
export class AuthService{
    constructor(
        private readonly redis:CacheService,
        private readonly userRepo:UserRepository ,
        private readonly emailService:EmailService ,
        private readonly hashData:Hash,
        private readonly tokenService:TokenService,

     ){}


     private async sendOtp(email :string) {
      
    const {key , otp} = createOtpandKey(email);
    const checkIsSentOtp = await this.redis.get(key);
    if(checkIsSentOtp){
      throw new BadRequestException("otp already sent")
    }
    const hashedOtp = await this.hashData.generateHash({text:String(otp)});
    await this.redis.set({key , value:hashedOtp , ttl:300});

    await this.emailService.sendEmail({
      subject:"reset password",
      to:email
    }, otp);

    return {
      message:"we sent an otp please check your email"
    }
     }


 async login(data: LoginDto) {
    const findUser = await this.userRepo.findOne({filter:{email:data.email , provider:ProviderEnums.System } });
    if(findUser){
      const matchPassword = await this.hashData.compareHash(data.password , findUser.password);
      if(matchPassword){
        if(findUser.isDeleted){
          let otpAndKeyReset = createOtpandKey(findUser.email);
          const checkRedisOtp = await this.redis.get(otpAndKeyReset.key);
          if(checkRedisOtp){
            throw new BadRequestException("otp already sent check your email");
          }
          const hashedOtp = await this.hashData.generateHash({text:String(otpAndKeyReset.otp)})
          await this.redis.set({
            key:otpAndKeyReset.key,
            value:hashedOtp,
            ttl:300
          })
          await this.emailService.sendEmail({
            subject:"to restor your account",
            to:findUser.email
          } , otpAndKeyReset.otp);
          return {
            message : "Your account has been deleted An OTP has been sent to your email to restore it"
          }
        }else{
          const token = await this.tokenService.createToken(findUser)
          return {user:findUser , token}
        }
      }
    
    }
      throw new BadRequestException("incorrect email or password")
  }
  async signUp(data:SignupDto , profileImage? :string):Promise<IUser> {
    const userCheck = await this.userRepo.findOne({filter:{email:data.email}});
    if(userCheck){
      throw new BadRequestException("email already exist try another one");
    }
    let  reslut : HydratedDocument<IUser>  ;

      data.password = await this.hashData.generateHash({text:data.password})

      reslut = await this.userRepo.create(data)
      if(!reslut){
        throw new BadRequestException("user created falied try again");
      }

      const otpInfo = createOtpandKey(String(reslut._id));
      const hashOtp = await this.hashData.generateHash({text:String(otpInfo.otp)});
      await this.redis.set({key:otpInfo.key , value:hashOtp});
      
      await this.emailService.sendEmail({
        to:data.email,
        subject:"signUp"
      },otpInfo.otp)
      return reslut;
    }
    
  async verifyEmail(data:VerifyDto): Promise<{message: string;}>{
    const findEmail = await this.userRepo.findOne({filter:{email:data.email}});
    if(!findEmail){
      throw new NotFoundException("email Not found try another one")
    }
    if(findEmail.confrimEmail){
      throw new BadRequestException("user already is verifyed")
    }
    const otpKey = createOtpKey(String(findEmail._id));
    const checkRedisOtp = await this.redis.get(otpKey);
    if(!checkRedisOtp){
      throw new NotFoundException("otp not found or expired")
    }
    if(await this.hashData.compareHash(data.dto , checkRedisOtp)){
      await this.redis.redisDelete(otpKey)
      const reslut = await this.userRepo.updateById({id:String(findEmail._id) , data :{confrimEmail:true} })
      return {
        message:"email is verified"
      }
    }else{
      throw new BadRequestException("otp not match")
    }
  }
  
  async resendOtp( {email}:resendEmailDto) : Promise<string>{
    const user = await this.userRepo.findOne({filter:{email}})
    if(!user){
      throw new NotFoundException("user not found")
    }
    if(user.confrimEmail){
      throw new BadRequestException("user already verified")
    }
      const newOtp = String(createOtp());
      const otpKey = createOtpKey(user.id)
      const hashedOtp =await this.hashData.generateHash({text:newOtp});
      await this.redis.set({key:otpKey , value:hashedOtp , ttl:300})
      try {
          await this.emailService.sendEmail({
          subject:"resend otp",
          to:user.email
        }, +newOtp);
      } catch (error) {
          await this.redis.redisDelete(otpKey);
          throw error;
      }

      return `otp resend sucessfully`
  }


    async restorAccount(email: string , otp:string|number){
      const checkUser = await this.userRepo.findOne({
        filter:{
          email
        }
      })
      if(!checkUser || !checkUser.isDeleted){
        throw new BadRequestException("email is not exist")
      }
      const otpKey = createOtpKey(email);
      const redisOtp = await this.redis.get(otpKey);
      console.log(otpKey);
      
      if(!redisOtp){
        throw new BadRequestException("you must go to login to send an otp")
      }
      const compareOtpReslut = await this.hashData.compareHash(String(otp) , redisOtp) ; 
        if(!compareOtpReslut){
        throw new BadRequestException("otp is not true")
        }
      const reslut = await this.userRepo.updateById<HUserDcument>({
        id:checkUser._id.toString(),
        data:{
          isDeleted:false
        }
      })
      await this.redis.redisDelete(otpKey)

      const tokens = await this.tokenService.createToken(reslut)
      return {
        message:"account restord sucessfully",
        user:reslut,
        tokens
      };


  }


  async sendOtpChangePassword(email:string){
    return await this.sendOtp(email)
  }

    async sendOtpForgetPassword(email:string){
    return await this.sendOtp(email)
  }

  async changePassowrd({ newPassword , otp }:ChangePasswordODto, user:HUserDcument){

    const checkUser = await this.userRepo.findById<IUser>(user._id.toString());
    if (!checkUser) {
      throw new BadRequestException("user not found");
    }

    const otpKey = createOtpKey(user.email)
    const otpRedis = await this.redis.get(otpKey);
    if(!otpRedis){
      throw new BadRequestException("not found an otp")
    }
    const compareOtp = await this.hashData.compareHash(otp , otpRedis);
    if(!compareOtp){
      throw new BadRequestException("otp is not true");
    }
    const hashedPassword = await this.hashData.generateHash({text:newPassword});
    if(await this.hashData.compareHash(newPassword , user.password)){
      throw new BadRequestException("don't set the same password");
    }

    await this.redis.redisDelete(otpKey);
    const reslut = await this.userRepo.updateById<IUser>({
      id:user._id,
      data:{
        password:hashedPassword
      }
    });
    return reslut;
  }
  
  async forgetPassword({email ,newPassword ,otp}:ForgetPasswordDto){
    const checkUser = await this.userRepo.findOne({
      filter:{
        email
      }
    });
    if (!checkUser) {
      throw new BadRequestException("user not found");
    }

    const otpKey = createOtpKey(email)
    const otpRedis = await this.redis.get(otpKey);
    if(!otpRedis){
      throw new BadRequestException("not found an otp")
    }
    const compareOtp = await this.hashData.compareHash(otp , otpRedis);
    if(!compareOtp){
      throw new BadRequestException("otp is not true");
    }
    const hashedPassword = await this.hashData.generateHash({text:newPassword});
        if(await this.hashData.compareHash(newPassword , checkUser.password)){
      throw new BadRequestException("don't set the same password");
    }

    await this.redis.redisDelete(otpKey);
    const reslut = await this.userRepo.updateOne<IUser>({
      filter:{
        email
      },
      data:{
        password:hashedPassword
      }
    })
    return reslut;

  }
}