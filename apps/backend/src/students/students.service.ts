import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Student, Teacher } from '../entities';
import { AssignTeacherDto, UpdateStudentDto } from './dto';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
    @InjectRepository(Teacher)
    private teacherRepository: Repository<Teacher>,
  ) {}

  async findAll(): Promise<Student[]> {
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

  async findOne(id: string): Promise<Student> {
    const student = await this.studentRepository.findOne({
      where: { id },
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

    if (!student) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }

    return student;
  }

  async findByCurrentUser(userId: string): Promise<Student> {
    const student = await this.studentRepository.findOne({
      where: { id: userId },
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

    if (!student) {
      throw new NotFoundException('Student profile not found');
    }

    return student;
  }

  async update(
    id: string,
    updateStudentDto: UpdateStudentDto,
    currentUserId: string,
  ): Promise<Student> {
    // Ensure student can only update their own profile
    if (id !== currentUserId) {
      throw new ForbiddenException('You can only update your own profile');
    }

    const student = await this.findOne(id);

    // If teacherId is being updated, validate the teacher exists
    if (updateStudentDto.teacherId) {
      const teacher = await this.teacherRepository.findOne({
        where: { id: updateStudentDto.teacherId },
      });

      if (!teacher) {
        throw new BadRequestException('Teacher not found');
      }
    }

    // Update only the fields that are provided
    Object.assign(student, updateStudentDto);

    const updatedStudent = await this.studentRepository.save(student);

    // Return without password field and reload relations
    return this.findOne(updatedStudent.id);
  }

  async remove(id: string, currentUserId: string): Promise<void> {
    // Ensure student can only delete their own profile
    if (id !== currentUserId) {
      throw new ForbiddenException('You can only delete your own profile');
    }

    const student = await this.findOne(id);
    await this.studentRepository.remove(student);
  }

  async assignTeacher(
    studentId: string,
    assignTeacherDto: AssignTeacherDto,
    currentUserId: string,
  ): Promise<Student> {
    // Ensure student can only assign teacher to their own profile
    if (studentId !== currentUserId) {
      throw new ForbiddenException(
        'You can only assign a teacher to your own profile',
      );
    }

    const student = await this.findOne(studentId);

    // Validate teacher exists
    const teacher = await this.teacherRepository.findOne({
      where: { id: assignTeacherDto.teacherId },
    });

    if (!teacher) {
      throw new BadRequestException('Teacher not found');
    }

    student.teacherId = assignTeacherDto.teacherId;
    await this.studentRepository.save(student);

    return this.findOne(student.id);
  }

  async removeTeacher(
    studentId: string,
    currentUserId: string,
  ): Promise<Student> {
    // Ensure student can only remove teacher from their own profile
    if (studentId !== currentUserId) {
      throw new ForbiddenException(
        'You can only remove a teacher from your own profile',
      );
    }

    const student = await this.findOne(studentId);

    student.teacherId = undefined;
    await this.studentRepository.save(student);

    return this.findOne(student.id);
  }

  async getStudentWithLessons(studentId: string): Promise<Student> {
    const student = await this.studentRepository.findOne({
      where: { id: studentId },
      relations: ['lessons', 'lessons.teacher', 'teacher'],
      select: [
        'id',
        'firstName',
        'lastName',
        'email',
        'instrument',
        'skillLevel',
        'notes',
        'teacherId',
      ],
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    return student;
  }

  async searchStudents(
    instrument?: string,
    skillLevel?: string,
    teacherId?: string,
  ): Promise<Student[]> {
    const query = this.studentRepository
      .createQueryBuilder('student')
      .leftJoinAndSelect('student.teacher', 'teacher');

    query.select([
      'student.id',
      'student.firstName',
      'student.lastName',
      'student.email',
      'student.instrument',
      'student.skillLevel',
      'student.notes',
      'student.teacherId',
      'student.createdAt',
      'teacher.id',
      'teacher.firstName',
      'teacher.lastName',
      'teacher.email',
    ]);

    if (instrument) {
      query.andWhere('student.instrument ILIKE :instrument', {
        instrument: `%${instrument}%`,
      });
    }

    if (skillLevel) {
      query.andWhere('student.skillLevel ILIKE :skillLevel', {
        skillLevel: `%${skillLevel}%`,
      });
    }

    if (teacherId) {
      query.andWhere('student.teacherId = :teacherId', { teacherId });
    }

    return query.getMany();
  }

  async getStudentsWithoutTeacher(): Promise<Student[]> {
    return this.studentRepository.find({
      where: { teacherId: IsNull() },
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
}
