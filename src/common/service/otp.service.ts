import { ObjectId } from "mongoose";

export const createOtp = (): number => {
  let otp: number = Math.floor(Math.random() * 100000);
  if (otp < 10000) {
    otp *= 10;
  }
  return otp;
};


export const createOtpKey = (key:string):string=>{
    return `otp::${key}`;
}

export const createRestPasswordOtpKey = (userId:string):string=>{
    return `ResetPasswordOtp::${userId}`;
}


export const createOtpandKey=(key:string): {
    otp: number
    key: string
}=>{
    return {
        otp :createOtp(),
        key:createOtpKey(key)
    }
}
