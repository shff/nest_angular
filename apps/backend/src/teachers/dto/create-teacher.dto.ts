import { IsNumber, IsOptional, IsString, Length, Min } from 'class-validator';

export class CreateTeacherDto {
  @IsOptional()
  @IsString()
  @Length(1, 100)
  instrument?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  experience?: number;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  hourlyRate?: number;
}
