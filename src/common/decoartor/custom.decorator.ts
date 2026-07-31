import { registerDecorator, ValidationArguments, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from "class-validator"

@ValidatorConstraint({name:"customText" , async:false})
export class MatchBetweenFileds<T = any> implements ValidatorConstraintInterface{
    validate(value: T, validationArguments?: ValidationArguments){
        // console.log(validationArguments);
        
        return value == validationArguments?.object[validationArguments.constraints[0]]
    }
    defaultMessage(validationArguments?: ValidationArguments): string {
        return `falid to match ${validationArguments?.constraints[0]} and ${validationArguments?.property}`
    }
}

export function isMatch<T = any>(constraints:string[] = [],validationOption?:ValidationOptions){
    return function(object :Object , propertyName :string){
        registerDecorator({
            propertyName:propertyName,
            target:object.constructor,
            options:validationOption,
            constraints,
            validator:MatchBetweenFileds<T>
        })
    }
}