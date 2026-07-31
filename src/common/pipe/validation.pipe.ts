import { ArgumentMetadata, BadRequestException, Injectable, PipeTransform } from "@nestjs/common";
import { ZodType } from "zod";



@Injectable()
export class CustomValidationPipe<T = any> implements PipeTransform{

    constructor(){}
    transform(value: T, metadata: ArgumentMetadata) {

        // const reslut = this.validation.safeParse(value);
        // if(!reslut.success){
        //     const error = reslut.error.issues.map((issue)=>{
        //         return {
        //             path:issue.path.join(" "),
        //             message:issue.message
        //         }
        //     })

        //     throw new BadRequestException({
        //         message:"validatin Error",
        //         errors:error
        //     })
        // }

        return value
    }
}