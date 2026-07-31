import { IsNotEmpty, IsString } from "class-validator";

export class deleteParams {

  @IsString()
  @IsNotEmpty()
  id!: string;
}
