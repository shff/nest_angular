import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Admin, Lesson, Student, Teacher, User, UserRole } from '../entities';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin)
    private adminRepository: Repository<Admin>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Teacher)
    private teacherRepository: Repository<Teacher>,
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
    @InjectRepository(Lesson)
    private lessonRepository: Repository<Lesson>,
  ) {}

  // Admin CRUD
  async findAllAdmins(): Promise<Admin[]> {
    return this.adminRepository.find({
      relations: ['user'],
    });
  }

  async findAdminById(id: string): Promise<Admin> {
    const admin = await this.adminRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!admin) {
      throw new NotFoundException(`Admin with ID ${id} not found`);
    }

    return admin;
  }

  // User Management
  async getAllUsers(): Promise<User[]> {
    return this.userRepository.find({
      select: [
        'id',
        'firstName',
        'lastName',
        'email',
        'createdAt',
        'updatedAt',
      ],
    });
  }

  async deleteUser(userId: string): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    await this.userRepository.remove(user);
  }

  // Teacher Management
  async getAllTeachers(): Promise<Teacher[]> {
    return this.teacherRepository.find({
      select: [
        'id',
        'firstName',
        'lastName',
        'email',
        'instrument',
        'experience',
        'bio',
        'hourlyRate',
        'createdAt',
      ],
    });
  }

  async deleteTeacher(teacherId: string): Promise<void> {
    const teacher = await this.teacherRepository.findOne({
      where: { id: teacherId },
    });
    if (!teacher) {
      throw new NotFoundException('Teacher not found');
    }
    await this.teacherRepository.remove(teacher);
  }

  // Student Management
  async getAllStudents(): Promise<Student[]> {
    return this.studentRepository.find({
      select: [
        'id',
        'firstName',
        'lastName',
        'email',
        'instrument',
        'skillLevel',
        'notes',
        'teacherId',
        'createdAt',
      ],
      relations: ['teacher'],
    });
  }

  async deleteStudent(studentId: string): Promise<void> {
    const student = await this.studentRepository.findOne({
      where: { id: studentId },
    });
    if (!student) {
      throw new NotFoundException('Student not found');
    }
    await this.studentRepository.remove(student);
  }

  // Lesson Management
  async getAllLessons(): Promise<Lesson[]> {
    return this.lessonRepository.find({
      relations: ['teacher', 'student'],
      order: { startTime: 'DESC' },
    });
  }

  async deleteLesson(lessonId: string): Promise<void> {
    const lesson = await this.lessonRepository.findOne({
      where: { id: lessonId },
    });
    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }
    await this.lessonRepository.remove(lesson);
  }

  // Reports and Analytics
  async getDashboardStats() {
    const [usersCount, teachersCount, studentsCount, lessonsCount] =
      await Promise.all([
        this.userRepository.count(),
        this.teacherRepository.count(),
        this.studentRepository.count(),
        this.lessonRepository.count(),
      ]);

    const recentLessons = await this.lessonRepository.find({
      relations: ['teacher', 'student'],
      order: { createdAt: 'DESC' },
      take: 10,
    });

    return {
      stats: {
        totalUsers: usersCount,
        totalTeachers: teachersCount,
        totalStudents: studentsCount,
        totalLessons: lessonsCount,
      },
      recentLessons,
    };
  }

  async getUsersByRole(role: UserRole) {
    if (role === UserRole.TEACHER) {
      return this.getAllTeachers();
    } else if (role === UserRole.STUDENT) {
      return this.getAllStudents();
    } else if (role === UserRole.ADMIN) {
      return this.findAllAdmins();
    }
    return this.getAllUsers();
  }
}
