import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lesson, LessonStatus, Student, Teacher, UserRole } from '../entities';
import {
  CreateLessonDto,
  RequestLessonDto,
  UpdateLessonDto,
  UpdateLessonStatusDto,
} from './dto';

@Injectable()
export class LessonsService {
  constructor(
    @InjectRepository(Lesson)
    private lessonRepository: Repository<Lesson>,
    @InjectRepository(Teacher)
    private teacherRepository: Repository<Teacher>,
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
  ) {}

  async createLesson(
    createLessonDto: CreateLessonDto,
    teacherId: string,
  ): Promise<Lesson> {
    // Validate teacher exists
    const teacher = await this.teacherRepository.findOne({
      where: { id: teacherId },
    });
    if (!teacher) {
      throw new NotFoundException('Teacher not found');
    }

    // Validate student exists
    const student = await this.studentRepository.findOne({
      where: { id: createLessonDto.studentId },
    });
    if (!student) {
      throw new NotFoundException('Student not found');
    }

    // Validate time slots
    const startTime = new Date(createLessonDto.startTime);
    const endTime = new Date(createLessonDto.endTime);

    if (startTime >= endTime) {
      throw new BadRequestException('Start time must be before end time');
    }

    if (startTime <= new Date()) {
      throw new BadRequestException('Cannot create lessons in the past');
    }

    // Check for conflicts
    await this.checkTimeConflicts(
      teacherId,
      createLessonDto.studentId,
      startTime,
      endTime,
    );

    const lesson = this.lessonRepository.create({
      teacherId,
      studentId: createLessonDto.studentId,
      startTime,
      endTime,
      notes: createLessonDto.notes,
      subject: createLessonDto.subject,
      status: LessonStatus.CONFIRMED, // Teachers can directly confirm lessons
    });

    return this.lessonRepository.save(lesson);
  }

  async requestLesson(
    requestLessonDto: RequestLessonDto,
    studentId: string,
  ): Promise<Lesson> {
    // Validate teacher exists
    const teacher = await this.teacherRepository.findOne({
      where: { id: requestLessonDto.teacherId },
    });
    if (!teacher) {
      throw new NotFoundException('Teacher not found');
    }

    // Validate student exists
    const student = await this.studentRepository.findOne({
      where: { id: studentId },
    });
    if (!student) {
      throw new NotFoundException('Student not found');
    }

    // Validate time slots
    const startTime = new Date(requestLessonDto.startTime);
    const endTime = new Date(requestLessonDto.endTime);

    if (startTime >= endTime) {
      throw new BadRequestException('Start time must be before end time');
    }

    if (startTime <= new Date()) {
      throw new BadRequestException('Cannot request lessons in the past');
    }

    // Check for conflicts
    await this.checkTimeConflicts(
      requestLessonDto.teacherId,
      studentId,
      startTime,
      endTime,
    );

    const lesson = this.lessonRepository.create({
      teacherId: requestLessonDto.teacherId,
      studentId,
      startTime,
      endTime,
      notes: requestLessonDto.notes,
      subject: requestLessonDto.subject,
      status: LessonStatus.REQUESTED, // Students can only request lessons
    });

    return this.lessonRepository.save(lesson);
  }

  private async checkTimeConflicts(
    teacherId: string,
    studentId: string,
    startTime: Date,
    endTime: Date,
    excludeLessonId?: string,
  ): Promise<void> {
    const conflictQuery = this.lessonRepository
      .createQueryBuilder('lesson')
      .where('lesson.status IN (:...statuses)', {
        statuses: [LessonStatus.CONFIRMED, LessonStatus.REQUESTED],
      })
      .andWhere(
        '(lesson.teacherId = :teacherId OR lesson.studentId = :studentId)',
        { teacherId, studentId },
      )
      .andWhere('lesson.startTime < :endTime AND lesson.endTime > :startTime', {
        startTime,
        endTime,
      });

    if (excludeLessonId) {
      conflictQuery.andWhere('lesson.id != :excludeLessonId', {
        excludeLessonId,
      });
    }

    const conflicts = await conflictQuery.getMany();

    if (conflicts.length > 0) {
      throw new ConflictException('Time slot conflicts with existing lesson');
    }
  }

  async findAll(
    status?: LessonStatus,
    teacherId?: string,
    studentId?: string,
    startDate?: string,
    endDate?: string,
  ): Promise<Lesson[]> {
    const query = this.lessonRepository
      .createQueryBuilder('lesson')
      .leftJoinAndSelect('lesson.teacher', 'teacher')
      .leftJoinAndSelect('lesson.student', 'student');

    if (status) {
      query.andWhere('lesson.status = :status', { status });
    }

    if (teacherId) {
      query.andWhere('lesson.teacherId = :teacherId', { teacherId });
    }

    if (studentId) {
      query.andWhere('lesson.studentId = :studentId', { studentId });
    }

    if (startDate && endDate) {
      query.andWhere('lesson.startTime BETWEEN :startDate AND :endDate', {
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      });
    }

    return query.orderBy('lesson.startTime', 'ASC').getMany();
  }

  async findOne(id: string): Promise<Lesson> {
    const lesson = await this.lessonRepository.findOne({
      where: { id },
      relations: ['teacher', 'student'],
    });

    if (!lesson) {
      throw new NotFoundException(`Lesson with ID ${id} not found`);
    }

    return lesson;
  }

  async updateLesson(
    id: string,
    updateLessonDto: UpdateLessonDto,
    userId: string,
    userRole: UserRole,
  ): Promise<Lesson> {
    const lesson = await this.findOne(id);

    // Authorization check
    if (userRole === UserRole.TEACHER && lesson.teacherId !== userId) {
      throw new ForbiddenException('You can only update your own lessons');
    }

    if (userRole === UserRole.STUDENT && lesson.studentId !== userId) {
      throw new ForbiddenException('You can only update your own lessons');
    }

    // Students can't change lesson status directly
    if (userRole === UserRole.STUDENT && updateLessonDto.status) {
      throw new ForbiddenException('Students cannot change lesson status');
    }

    // Validate time changes if provided
    if (updateLessonDto.startTime || updateLessonDto.endTime) {
      const startTime = updateLessonDto.startTime
        ? new Date(updateLessonDto.startTime)
        : lesson.startTime;
      const endTime = updateLessonDto.endTime
        ? new Date(updateLessonDto.endTime)
        : lesson.endTime;

      if (startTime >= endTime) {
        throw new BadRequestException('Start time must be before end time');
      }

      if (startTime <= new Date()) {
        throw new BadRequestException('Cannot schedule lessons in the past');
      }

      // Check for conflicts (excluding current lesson)
      await this.checkTimeConflicts(
        lesson.teacherId,
        lesson.studentId,
        startTime,
        endTime,
        lesson.id,
      );
    }

    Object.assign(lesson, updateLessonDto);
    return this.lessonRepository.save(lesson);
  }

  async updateLessonStatus(
    id: string,
    updateStatusDto: UpdateLessonStatusDto,
    userId: string,
    userRole: UserRole,
  ): Promise<Lesson> {
    const lesson = await this.findOne(id);

    // Only teachers can change lesson status
    if (userRole !== UserRole.TEACHER) {
      throw new ForbiddenException('Only teachers can change lesson status');
    }

    // Teachers can only change status of their own lessons
    if (lesson.teacherId !== userId) {
      throw new ForbiddenException(
        'You can only change status of your own lessons',
      );
    }

    lesson.status = updateStatusDto.status;
    return this.lessonRepository.save(lesson);
  }

  async deleteLesson(
    id: string,
    userId: string,
    userRole: UserRole,
  ): Promise<void> {
    const lesson = await this.findOne(id);

    // Authorization check
    if (userRole === UserRole.TEACHER && lesson.teacherId !== userId) {
      throw new ForbiddenException('You can only delete your own lessons');
    }

    if (userRole === UserRole.STUDENT && lesson.studentId !== userId) {
      throw new ForbiddenException('You can only delete your own lessons');
    }

    // Don't allow deletion of completed lessons
    if (lesson.status === LessonStatus.COMPLETED) {
      throw new BadRequestException('Cannot delete completed lessons');
    }

    await this.lessonRepository.remove(lesson);
  }

  async getMyLessons(
    userId: string,
    userRole: UserRole,
    status?: LessonStatus,
  ): Promise<Lesson[]> {
    const query = this.lessonRepository
      .createQueryBuilder('lesson')
      .leftJoinAndSelect('lesson.teacher', 'teacher')
      .leftJoinAndSelect('lesson.student', 'student');

    if (userRole === UserRole.TEACHER) {
      query.where('lesson.teacherId = :userId', { userId });
    } else {
      query.where('lesson.studentId = :userId', { userId });
    }

    if (status) {
      query.andWhere('lesson.status = :status', { status });
    }

    return query.orderBy('lesson.startTime', 'ASC').getMany();
  }

  async getPendingRequests(teacherId: string): Promise<Lesson[]> {
    return this.lessonRepository.find({
      where: {
        teacherId,
        status: LessonStatus.REQUESTED,
      },
      relations: ['student'],
      order: { startTime: 'ASC' },
    });
  }

  async getUpcomingLessons(
    userId: string,
    userRole: UserRole,
  ): Promise<Lesson[]> {
    const query = this.lessonRepository
      .createQueryBuilder('lesson')
      .leftJoinAndSelect('lesson.teacher', 'teacher')
      .leftJoinAndSelect('lesson.student', 'student')
      .where('lesson.status = :status', { status: LessonStatus.CONFIRMED })
      .andWhere('lesson.startTime > :now', { now: new Date() });

    if (userRole === UserRole.TEACHER) {
      query.andWhere('lesson.teacherId = :userId', { userId });
    } else {
      query.andWhere('lesson.studentId = :userId', { userId });
    }

    return query.orderBy('lesson.startTime', 'ASC').getMany();
  }
}
