import {z} from "zod"


export const authValidationSchame = {
    body : z.strictObject({
        name:z.string({error:"name is requried"}).min(10,{error:"min length 10 charcter"}).max(30, {error:"max length 30 charcter"}),
        email:z.email({error:"email is requried"}),
        age:z.number({error:"age is requried"}).min(18, {error:"min age is 18 years"}).max(60 , {error:"max age is 60 years"}),
        gender:z.enum(['male' , 'female'] , {error:"gender must e male or female"}),
        password:z.string().min(5 , {error:"min length is 5 char"}).max(20 , {error:"max length 20 char"}),
        confirmPassword:z.string().min(5 , {error:"min length is 5 char"}).max(20 , {error:"max length 20 char"}),
    }).superRefine((data , ctx)=>{
        if(data.confirmPassword != data.password){
            ctx.addIssue({code:"custom" , message:"password not match confirmPassword"})
        }
    })
}


export const verifySchame = {
    body:z.strictObject({
        email:z.email({ pattern :z.regexes.email,message:"this is invalid email"}),
        otp:z.string({error:"otp is requried"}).min(4).max(10)
    })
}