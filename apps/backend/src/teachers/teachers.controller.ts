import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { GetUser, Roles } from '../auth/decorators';
import { JwtAuthGuard, RolesGuard } from '../auth/guards';
import { UserRole } from '../entities';
import { UpdateTeacherDto } from './dto';
import { TeachersService } from './teachers.service';

@Controller('teachers')
@UseGuards(JwtAuthGuard)
export class TeachersController {
  constructor(private readonly teachersService: TeachersService) {}

  @Get()
  findAll(
    @Query('instrument') instrument?: string,
    @Query('minExperience') minExperience?: string,
  ) {
    const minExp = minExperience ? parseInt(minExperience, 10) : undefined;
    return this.teachersService.searchTeachers(instrument, minExp);
  }

  @Get('me')
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER)
  getMyProfile(@GetUser('id') userId: string) {
    return this.teachersService.findByCurrentUser(userId);
  }

  @Get('me/students')
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER)
  getMyStudents(@GetUser('id') teacherId: string) {
    return this.teachersService.getMyStudents(teacherId);
  }

  @Get('me/lessons')
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER)
  getMyLessons(@GetUser('id') teacherId: string) {
    return this.teachersService.getTeacherWithLessons(teacherId);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.teachersService.findOne(id);
  }

  @Patch('me')
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER)
  updateMyProfile(
    @GetUser('id') userId: string,
    @Body() updateTeacherDto: UpdateTeacherDto,
  ) {
    return this.teachersService.update(userId, updateTeacherDto, userId);
  }

  @Delete('me')
  @UseGuards(RolesGuard)
  @Roles(UserRole.TEACHER)
  removeMyProfile(@GetUser('id') userId: string) {
    return this.teachersService.remove(userId, userId);
  }
}
