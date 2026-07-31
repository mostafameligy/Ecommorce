import { applyDecorators, UseGuards } from "@nestjs/common"
import { Token } from "./token.decorator"
import { TokenTypeEnums } from "../enum"
import { AuthenticationGuard } from "../guard"

export const Auth = (tokenType:TokenTypeEnums = TokenTypeEnums.Access)=>{
    return applyDecorators(  
        Token(tokenType),
        UseGuards(AuthenticationGuard))
}