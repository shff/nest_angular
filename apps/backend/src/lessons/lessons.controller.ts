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
import { LessonStatus, UserRole } from '../entities';
import {
  CreateLessonDto,
  RequestLessonDto,
  UpdateLessonDto,
  UpdateLessonStatusDto,
} from './dto';
import { LessonsService } from './lessons.service';

@Controller('lessons')
@UseGuards(JwtAuthGuard)
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER)
  createLesson(
    @Body() createLessonDto: CreateLessonDto,
    @GetUser('id') teacherId: string,
  ) {
    return this.lessonsService.createLesson(createLessonDto, teacherId);
  }

  @Post('request')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STUDENT)
  requestLesson(
    @Body() requestLessonDto: RequestLessonDto,
    @GetUser('id') studentId: string,
  ) {
    return this.lessonsService.requestLesson(requestLessonDto, studentId);
  }

  @Get()
  findAll(
    @Query('status') status?: LessonStatus,
    @Query('teacherId') teacherId?: string,
    @Query('studentId') studentId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.lessonsService.findAll(
      status,
      teacherId,
      studentId,
      startDate,
      endDate,
    );
  }

  @Get('my-lessons')
  getMyLessons(
    @GetUser('id') userId: string,
    @GetUser('role') userRole: UserRole,
    @Query('status') status?: LessonStatus,
  ) {
    return this.lessonsService.getMyLessons(userId, userRole, status);
  }

  @Get('pending-requests')
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER)
  getPendingRequests(@GetUser('id') teacherId: string) {
    return this.lessonsService.getPendingRequests(teacherId);
  }

  @Get('upcoming')
  getUpcomingLessons(
    @GetUser('id') userId: string,
    @GetUser('role') userRole: UserRole,
  ) {
    return this.lessonsService.getUpcomingLessons(userId, userRole);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.lessonsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateLessonDto: UpdateLessonDto,
    @GetUser('id') userId: string,
    @GetUser('role') userRole: UserRole,
  ) {
    return this.lessonsService.updateLesson(
      id,
      updateLessonDto,
      userId,
      userRole,
    );
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER)
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateStatusDto: UpdateLessonStatusDto,
    @GetUser('id') teacherId: string,
    @GetUser('role') userRole: UserRole,
  ) {
    return this.lessonsService.updateLessonStatus(
      id,
      updateStatusDto,
      teacherId,
      userRole,
    );
  }

  @Delete(':id')
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @GetUser('id') userId: string,
    @GetUser('role') userRole: UserRole,
  ) {
    return this.lessonsService.deleteLesson(id, userId, userRole);
  }
}
