import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { GetUser, Roles } from '../auth/decorators';
import { JwtAuthGuard, RolesGuard } from '../auth/guards';
import { UserRole } from '../entities';
import { AssignTeacherDto, UpdateStudentDto } from './dto';
import { StudentsService } from './students.service';

@Controller('students')
@UseGuards(JwtAuthGuard)
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  findAll(
    @Query('instrument') instrument?: string,
    @Query('skillLevel') skillLevel?: string,
    @Query('teacherId') teacherId?: string,
  ) {
    return this.studentsService.searchStudents(
      instrument,
      skillLevel,
      teacherId,
    );
  }

  @Get('without-teacher')
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER)
  getStudentsWithoutTeacher() {
    return this.studentsService.getStudentsWithoutTeacher();
  }

  @Get('me')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STUDENT)
  getMyProfile(@GetUser('id') userId: string) {
    return this.studentsService.findByCurrentUser(userId);
  }

  @Get('me/lessons')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STUDENT)
  getMyLessons(@GetUser('id') studentId: string) {
    return this.studentsService.getStudentWithLessons(studentId);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.studentsService.findOne(id);
  }

  @Patch('me')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STUDENT)
  updateMyProfile(
    @GetUser('id') userId: string,
    @Body() updateStudentDto: UpdateStudentDto,
  ) {
    return this.studentsService.update(userId, updateStudentDto, userId);
  }

  @Post('me/assign-teacher')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STUDENT)
  assignTeacher(
    @GetUser('id') userId: string,
    @Body() assignTeacherDto: AssignTeacherDto,
  ) {
    return this.studentsService.assignTeacher(userId, assignTeacherDto, userId);
  }

  @Delete('me/remove-teacher')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STUDENT)
  removeTeacher(@GetUser('id') userId: string) {
    return this.studentsService.removeTeacher(userId, userId);
  }

  @Delete('me')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STUDENT)
  removeMyProfile(@GetUser('id') userId: string) {
    return this.studentsService.remove(userId, userId);
  }
}
