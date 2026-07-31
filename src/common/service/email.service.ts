
    import nodemailer from "nodemailer";
import Mail from "nodemailer/lib/mailer";
import { Injectable } from "@nestjs/common";
import { createHtmlEmail } from "./email.createMessage";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class EmailService{

    private appEmail:string;
    private appPassword:string;
    constructor(private readonly configService:ConfigService){
        this.appEmail = this.configService.get<string>("APP_EMAIL") as string
        this.appPassword = this.configService.get<string>("APP_PASSWORD") as string
    }
    
    
    sendEmail = async ({subject , to  }:Mail.Options, otp:number):Promise<void>=>{
     
     const transport = nodemailer.createTransport({
         service:"gmail",
         auth:{
             user:this.appEmail,
             pass:this.appPassword
         }
     })
     try {
        transport.sendMail({
            from :`"mostafa meligy" ${this.appEmail}`,
            to,
            subject,
            html:createHtmlEmail(otp)
        })
        console.log("send email sucessfully");
     } catch (error) {
        console.log(error);
        
     }
}

}