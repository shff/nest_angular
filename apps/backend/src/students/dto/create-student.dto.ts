import { IsOptional, IsString, IsUUID, Length } from 'class-validator';

export class CreateStudentDto {
  @IsOptional()
  @IsString()
  @Length(1, 100)
  instrument?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  @Length(1, 50)
  skillLevel?: string;

  @IsOptional()
  @IsUUID()
  teacherId?: string;
}
