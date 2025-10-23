import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Lesson, Student, Teacher } from '../entities';
import { LessonStatus } from '../entities/lesson-status.enum';
import { LessonsService } from './lessons.service';

describe('LessonsService', () => {
  let service: LessonsService;
  let lessonRepository: Repository<Lesson>;
  let studentRepository: Repository<Student>;
  let teacherRepository: Repository<Teacher>;

  const mockLesson = {
    id: '1',
    studentId: '1',
    teacherId: '1',
    status: LessonStatus.CONFIRMED,
    notes: 'Test lesson',
    startTime: new Date(),
    endTime: new Date(),
    teacher: new Teacher(),
    student: new Student(),
    createdAt: new Date(),
    updatedAt: new Date(),
    duration: 0,
    isUpcoming: false,
    isPast: false,
  } satisfies Lesson;

  const mockStudent = {
    id: '1',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    lessons: [],
    password: '',
    createdAt: new Date(),
    updatedAt: new Date(),
    hashPassword: function (): Promise<void> {
      throw new Error('Function not implemented.');
    },
    validatePassword: function (): Promise<boolean> {
      throw new Error('Function not implemented.');
    },
    fullName: '',
  } satisfies Student;

  const mockTeacher = {
    id: '1',
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane@example.com',
    lessons: [],
    password: '',
    createdAt: new Date(),
    updatedAt: new Date(),
    hashPassword: function (): Promise<void> {
      throw new Error('Function not implemented.');
    },
    validatePassword: function (): Promise<boolean> {
      throw new Error('Function not implemented.');
    },
    fullName: '',
  } satisfies Teacher;

  const mockRepositories = {
    lesson: {
      find: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn(),
      remove: jest.fn(),
      create: jest.fn(),
      createQueryBuilder: jest.fn(),
    },
    student: {
      findOne: jest.fn(),
    },
    teacher: {
      findOne: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LessonsService,
        {
          provide: getRepositoryToken(Lesson),
          useValue: mockRepositories.lesson,
        },
        {
          provide: getRepositoryToken(Student),
          useValue: mockRepositories.student,
        },
        {
          provide: getRepositoryToken(Teacher),
          useValue: mockRepositories.teacher,
        },
      ],
    }).compile();

    service = module.get<LessonsService>(LessonsService);
    lessonRepository = module.get<Repository<Lesson>>(
      getRepositoryToken(Lesson),
    );
    studentRepository = module.get<Repository<Student>>(
      getRepositoryToken(Student),
    );
    teacherRepository = module.get<Repository<Teacher>>(
      getRepositoryToken(Teacher),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return array of lessons', async () => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([mockLesson]),
      } as unknown as SelectQueryBuilder<Lesson>;
      jest
        .spyOn(lessonRepository, 'createQueryBuilder')
        .mockReturnValue(mockQueryBuilder);

      const result = await service.findAll();
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('findOne', () => {
    it('should return a lesson when found', async () => {
      jest.spyOn(lessonRepository, 'findOne').mockResolvedValue(mockLesson);

      const result = await service.findOne('1');
      expect(result).toBeDefined();
      expect(result.id).toBe('1');
    });

    it('should throw NotFoundException when lesson not found', async () => {
      jest.spyOn(lessonRepository, 'findOne').mockResolvedValue(null);

      try {
        await service.findOne('999');
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
      }
    });
  });

  describe('createLesson', () => {
    it('should create lesson', async () => {
      const futureDate = new Date(Date.now() + 86400000); // Tomorrow
      const createDto = {
        studentId: '1',
        startTime: futureDate.toISOString(),
        endTime: new Date(futureDate.getTime() + 3600000).toISOString(), // 1 hour later
        notes: 'New lesson',
        subject: 'Piano',
      };

      jest.spyOn(teacherRepository, 'findOne').mockResolvedValue(mockTeacher);
      jest.spyOn(studentRepository, 'findOne').mockResolvedValue(mockStudent);

      // Mock the conflict check query builder
      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]), // No conflicts
      } as unknown as SelectQueryBuilder<Lesson>;
      jest
        .spyOn(lessonRepository, 'createQueryBuilder')
        .mockReturnValue(mockQueryBuilder);

      jest.spyOn(lessonRepository, 'create').mockReturnValue(mockLesson);
      jest.spyOn(lessonRepository, 'save').mockResolvedValue(mockLesson);

      const result = await service.createLesson(createDto, '1');
      expect(result).toBeDefined();
    });

    it('should throw ConflictException when lesson conflicts', async () => {
      const futureDate = new Date(Date.now() + 86400000); // Tomorrow
      const createDto = {
        studentId: '1',
        startTime: futureDate.toISOString(),
        endTime: new Date(futureDate.getTime() + 3600000).toISOString(), // 1 hour later
        notes: 'New lesson',
        subject: 'Piano',
      };

      jest.spyOn(teacherRepository, 'findOne').mockResolvedValue(mockTeacher);
      jest.spyOn(studentRepository, 'findOne').mockResolvedValue(mockStudent);

      // Mock the queryBuilder chain to return a conflict
      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([mockLesson]), // Conflict exists
      } as unknown as SelectQueryBuilder<Lesson>;
      jest
        .spyOn(lessonRepository, 'createQueryBuilder')
        .mockReturnValue(mockQueryBuilder);

      try {
        await service.createLesson(createDto, '1');
      } catch (error) {
        expect(error).toBeInstanceOf(ConflictException);
      }
    });
  });
});
