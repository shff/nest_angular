import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student, Teacher } from '../entities';
import { UpdateTeacherDto } from './dto';

@Injectable()
export class TeachersService {
  constructor(
    @InjectRepository(Teacher)
    private teacherRepository: Repository<Teacher>,
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
  ) {}

  async findAll(): Promise<Teacher[]> {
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

  async findOne(id: string): Promise<Teacher> {
    const teacher = await this.teacherRepository.findOne({
      where: { id },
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

    if (!teacher) {
      throw new NotFoundException(`Teacher with ID ${id} not found`);
    }

    return teacher;
  }

  async findByCurrentUser(userId: string): Promise<Teacher> {
    const teacher = await this.teacherRepository.findOne({
      where: { id: userId },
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

    if (!teacher) {
      throw new NotFoundException('Teacher profile not found');
    }

    return teacher;
  }

  async update(
    id: string,
    updateTeacherDto: UpdateTeacherDto,
    currentUserId: string,
  ): Promise<Teacher> {
    // Ensure teacher can only update their own profile
    if (id !== currentUserId) {
      throw new ForbiddenException('You can only update your own profile');
    }

    const teacher = await this.findOne(id);

    // Update only the fields that are provided
    Object.assign(teacher, updateTeacherDto);

    const updatedTeacher = await this.teacherRepository.save(teacher);

    // Return without password field
    const { password: _password, ...result } = updatedTeacher;
    void _password;
    return result as Teacher;
  }

  async remove(id: string, currentUserId: string): Promise<void> {
    // Ensure teacher can only delete their own profile
    if (id !== currentUserId) {
      throw new ForbiddenException('You can only delete your own profile');
    }

    const teacher = await this.findOne(id);
    await this.teacherRepository.remove(teacher);
  }

  async getMyStudents(teacherId: string): Promise<Student[]> {
    return this.studentRepository.find({
      where: { teacherId },
      select: [
        'id',
        'firstName',
        'lastName',
        'email',
        'instrument',
        'skillLevel',
        'notes',
        'createdAt',
      ],
    });
  }

  async getTeacherWithLessons(teacherId: string): Promise<Teacher> {
    const teacher = await this.teacherRepository.findOne({
      where: { id: teacherId },
      relations: ['lessons', 'lessons.student'],
      select: [
        'id',
        'firstName',
        'lastName',
        'email',
        'instrument',
        'experience',
        'bio',
        'hourlyRate',
      ],
    });

    if (!teacher) {
      throw new NotFoundException(`Teacher with ID ${teacherId} not found`);
    }

    return teacher;
  }

  async searchTeachers(
    instrument?: string,
    minExperience?: number,
  ): Promise<Teacher[]> {
    const query = this.teacherRepository.createQueryBuilder('teacher');

    query.select([
      'teacher.id',
      'teacher.firstName',
      'teacher.lastName',
      'teacher.email',
      'teacher.instrument',
      'teacher.experience',
      'teacher.bio',
      'teacher.hourlyRate',
      'teacher.createdAt',
    ]);

    if (instrument) {
      query.andWhere('teacher.instrument ILIKE :instrument', {
        instrument: `%${instrument}%`,
      });
    }

    if (minExperience !== undefined) {
      query.andWhere('teacher.experience >= :minExperience', { minExperience });
    }

    return query.getMany();
  }
}
