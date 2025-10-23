import { PartialType } from '@nestjs/mapped-types';
import { IsEnum, IsOptional } from 'class-validator';
import { LessonStatus } from '../../entities';
import { CreateLessonDto } from './create-lesson.dto';

export class UpdateLessonDto extends PartialType(CreateLessonDto) {
  @IsOptional()
  @IsEnum(LessonStatus)
  status?: LessonStatus;
}
