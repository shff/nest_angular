import { IsEnum } from 'class-validator';
import { LessonStatus } from '../../entities';

export class UpdateLessonStatusDto {
  @IsEnum(LessonStatus)
  status: LessonStatus;
}
