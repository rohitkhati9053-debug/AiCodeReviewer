import { IsBoolean, IsMongoId, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
export class CreateChatDto { @IsOptional() @IsString() @MinLength(1) @MaxLength(120) title?:string; @IsOptional() @IsMongoId() projectId?:string; }
export class UpdateChatDto { @IsOptional() @IsString() @MinLength(1) @MaxLength(120) title?:string; @IsOptional() @IsBoolean() archived?:boolean; @IsOptional() @IsMongoId() projectId?:string; }
