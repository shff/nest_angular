import {
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../auth/decorators';
import { JwtAuthGuard, RolesGuard } from '../auth/guards';
import { UserRole } from '../entities';
import { AdminService } from './admin.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // Dashboard
  @Get('dashboard')
  getDashboard() {
    return this.adminService.getDashboardStats();
  }

  // User Management
  @Get('users')
  getAllUsers(@Query('role') role?: UserRole) {
    if (role) {
      return this.adminService.getUsersByRole(role);
    }
    return this.adminService.getAllUsers();
  }

  @Delete('users/:id')
  deleteUser(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminService.deleteUser(id);
  }

  // Teacher Management
  @Get('teachers')
  getAllTeachers() {
    return this.adminService.getAllTeachers();
  }

  @Delete('teachers/:id')
  deleteTeacher(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminService.deleteTeacher(id);
  }

  // Student Management
  @Get('students')
  getAllStudents() {
    return this.adminService.getAllStudents();
  }

  @Delete('students/:id')
  deleteStudent(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminService.deleteStudent(id);
  }

  // Lesson Management
  @Get('lessons')
  getAllLessons() {
    return this.adminService.getAllLessons();
  }

  @Delete('lessons/:id')
  deleteLesson(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminService.deleteLesson(id);
  }

  // Admin Management
  @Get('admins')
  getAllAdmins() {
    return this.adminService.findAllAdmins();
  }

  @Get('admins/:id')
  getAdminById(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminService.findAdminById(id);
  }
}
