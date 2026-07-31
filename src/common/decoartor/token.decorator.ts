import { SetMetadata } from "@nestjs/common"
import { TokenTypeEnums } from "../enum"

export const tokenTypeName = "tokenType"

export const Token = (tokenType :TokenTypeEnums = TokenTypeEnums.Access)=>{
    return SetMetadata(tokenTypeName, tokenType)
}